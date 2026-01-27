import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { body, param, query, validationResult } from 'express-validator';
import pool from '../DB/db.js';

const router = express.Router();

// All routes require client authentication
router.use(protect);
router.use(authorize('client'));

// Add debug middleware to see what's in req.user
router.use((req, res, next) => {
  console.log('DEBUG - req.user:', req.user);
  console.log('DEBUG - req.user.clientId:', req.user?.clientId);
  console.log('DEBUG - req.user.id:', req.user?.id);
  next();
});

// ================= JOBS ROUTES =================

// @route   GET /api/client/jobs
// @desc    Get all jobs for a client
// @access  Private (Client)
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['all', 'active', 'inactive', 'draft', 'expired']),
  query('search').optional().trim(),
  query('job_type').optional().trim(),
  query('sortBy').optional().isIn(['created_at', 'job_title', 'expiry_date', 'salary_min']),
  query('sortOrder').optional().isIn(['ASC', 'DESC']),
  query('client_id').optional().isInt({ min: 1 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const {
      status = 'all',
      search = '',
      job_type = '',
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      client_id
    } = req.query;

    // Get clientId from authenticated user - use clientId from JWT
    const clientId = req.user.clientId;
    console.log('DEBUG - Using clientId from JWT:', clientId);

    if (!clientId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No client ID found in token'
      });
    }

    const offset = (page - 1) * limit;
    const queryParams = [clientId];
    let paramCount = 2;

    let baseQuery = `
      SELECT 
        j.*,
        COUNT(ja.id) as applications_count
      FROM jobs j
      LEFT JOIN job_applications ja ON j.id = ja.job_id
    `;

    let whereConditions = ['j.client_id = $1'];

    if (status !== 'all') {
      if (status === 'expired') {
        whereConditions.push(`j.expiry_date < CURRENT_DATE AND j.job_status = 'active'`);
      } else {
        whereConditions.push(`j.job_status = $${paramCount}`);
        queryParams.push(status);
        paramCount++;
      }
    }

    if (job_type) {
      whereConditions.push(`j.job_type = $${paramCount}`);
      queryParams.push(job_type);
      paramCount++;
    }

    if (search) {
      whereConditions.push(`(
        j.job_title ILIKE $${paramCount} OR 
        j.job_description ILIKE $${paramCount}
      )`);
      queryParams.push(`%${search}%`);
      paramCount++;
    }

    if (whereConditions.length > 0) {
      baseQuery += ' WHERE ' + whereConditions.join(' AND ');
    }

    baseQuery += ' GROUP BY j.id';

    const countQuery = `SELECT COUNT(*) FROM (${baseQuery}) as subquery`;
    const countResult = await pool.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].count);

    const validSortColumns = {
      'created_at': 'j.created_at',
      'job_title': 'j.job_title',
      'expiry_date': 'j.expiry_date',
      'salary_min': 'j.salary_min'
    };

    const sortColumn = validSortColumns[sortBy] || 'j.created_at';
    const sortDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    baseQuery += ` ORDER BY ${sortColumn} ${sortDirection} LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(parseInt(limit), offset);

    const result = await pool.query(baseQuery, queryParams);

    const jobs = await Promise.all(result.rows.map(async (job) => {
      const categoryResult = await pool.query(`
        SELECT jc.category_name 
        FROM job_category_map jcm
        JOIN job_categories jc ON jcm.category_id = jc.id
        WHERE jcm.job_id = $1
      `, [job.id]);

      const locationResult = await pool.query(`
        SELECT l.city_name, l.country_name 
        FROM job_locations_map jlm
        JOIN locations l ON jlm.location_id = l.id
        WHERE jlm.job_id = $1
        LIMIT 1
      `, [job.id]);

      const skillsResult = await pool.query(`
        SELECT s.skill_name 
        FROM job_skills_map jsm
        JOIN skills s ON jsm.skill_id = s.id
        WHERE jsm.job_id = $1
      `, [job.id]);

      return {
        ...job,
        categories: categoryResult.rows.map(c => c.category_name),
        location: locationResult.rows[0] ? 
          `${locationResult.rows[0].city_name}, ${locationResult.rows[0].country_name}` : 
          'Not specified',
        skills: skillsResult.rows.map(s => s.skill_name),
        applications_count: parseInt(job.applications_count) || 0
      };
    }));

    res.json({
      success: true,
      data: jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get client jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs'
    });
  }
});

// ================= CLIENT APPLICATIONS ROUTES =================

// @route   GET /api/client/jobs/applications
// @desc    Get applications for client's jobs
// @access  Private (Client)
router.get('/applications', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().trim(),
  query('job_id').optional().isInt({ min: 1 }),
  query('search').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const clientId = req.user.clientId;
    const { page = 1, limit = 10, status = '', job_id = '', search = '' } = req.query;
    const offset = (page - 1) * limit;

    console.log(`Fetching applications for client ${clientId}`);

    // First, check what columns exist in job_applications table
    const columnsCheck = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'job_applications'
      ORDER BY ordinal_position
    `);
    
    console.log('Available columns in job_applications:', columnsCheck.rows.map(r => r.column_name));

    // Build query based on available columns
    const availableColumns = columnsCheck.rows.map(r => r.column_name);
    
    // Start building the query
    let query = `
      SELECT 
        ja.id,
        ja.job_id,
        ja.user_id as candidate_id,
        ja.status,
        ja.applied_at,
        j.job_title,
        j.job_type,
        j.salary_min,
        j.salary_max
    `;
    
    // Add cover_letter only if it exists in the table
    if (availableColumns.includes('cover_letter')) {
      query += `, ja.cover_letter`;
    } else {
      query += `, NULL as cover_letter`;
    }
    
    // Continue with the rest of the query
    query += `
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      WHERE j.client_id = $1
    `;
    
    const queryParams = [clientId];
    let paramCount = 2;

    // Status filter
    if (status && status.trim() !== '') {
      query += ` AND ja.status = $${paramCount}`;
      queryParams.push(status.trim());
      paramCount++;
    }

    // Job filter
    if (job_id && job_id.trim() !== '') {
      query += ` AND ja.job_id = $${paramCount}`;
      queryParams.push(job_id.trim());
      paramCount++;
    }

    // Search filter - Check if search is provided
    if (search && search.trim() !== '') {
      // First check if candidates table exists
      const candidatesExist = await pool.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'candidates'
        )
      `);
      
      if (candidatesExist.rows[0].exists) {
        // If candidates table exists, include it in the join and search
        query = query.replace(
          'FROM job_applications ja\n      JOIN jobs j ON ja.job_id = j.id',
          `FROM job_applications ja
           JOIN jobs j ON ja.job_id = j.id
           JOIN candidates c ON ja.user_id = c.id`
        );
        
        query += ` AND (
          c.first_name ILIKE $${paramCount} OR 
          c.last_name ILIKE $${paramCount} OR 
          c.email ILIKE $${paramCount} OR
          j.job_title ILIKE $${paramCount}
        )`;
        queryParams.push(`%${search.trim()}%`);
        paramCount++;
      } else {
        // If candidates table doesn't exist, search only in job titles
        query += ` AND j.job_title ILIKE $${paramCount}`;
        queryParams.push(`%${search.trim()}%`);
        paramCount++;
      }
    } else {
      // If no search, still join candidates table to get candidate data
      const candidatesExist = await pool.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'candidates'
        )
      `);
      
      if (candidatesExist.rows[0].exists) {
        query = query.replace(
          'FROM job_applications ja\n      JOIN jobs j ON ja.job_id = j.id',
          `FROM job_applications ja
           JOIN jobs j ON ja.job_id = j.id
           JOIN candidates c ON ja.user_id = c.id`
        );
      }
    }

    query += ` ORDER BY ja.applied_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(parseInt(limit), offset);

    console.log('Executing applications query with params:', queryParams);
    console.log('Query:', query);
    
    const result = await pool.query(query, queryParams);

    // Process the results to get company name if available
    const applicationsWithDetails = await Promise.all(result.rows.map(async (app) => {
      try {
        // Get company name from clients_requests if available
        const companyResult = await pool.query(`
          SELECT cr.company_name
          FROM jobs j
          JOIN clients cl ON j.client_id = cl.id
          LEFT JOIN clients_requests cr ON cl.request_id = cr.id
          WHERE j.id = $1
        `, [app.job_id]);
        
        // Get candidate details if candidates table exists
        let candidateDetails = {};
        const candidatesExist = await pool.query(`
          SELECT EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'candidates'
          )
        `);
        
        if (candidatesExist.rows[0].exists && app.candidate_id) {
          const candidateResult = await pool.query(`
            SELECT 
              first_name, 
              last_name, 
              email, 
              phone, 
              current_designation, 
              current_company, 
              portfolio_url
            FROM candidates 
            WHERE id = $1
          `, [app.candidate_id]);
          
          if (candidateResult.rows.length > 0) {
            candidateDetails = candidateResult.rows[0];
          }
        }
        
        return {
          ...app,
          company_name: companyResult.rows[0]?.company_name || 'Unknown Company',
          first_name: candidateDetails.first_name || 'Unknown',
          last_name: candidateDetails.last_name || 'Candidate',
          email: candidateDetails.email || '',
          phone: candidateDetails.phone || '',
          current_designation: candidateDetails.current_designation || '',
          current_company: candidateDetails.current_company || '',
          portfolio_url: candidateDetails.portfolio_url || ''
        };
      } catch (detailError) {
        console.warn('Error fetching application details:', detailError.message);
        return {
          ...app,
          company_name: 'Unknown Company',
          first_name: 'Unknown',
          last_name: 'Candidate',
          email: '',
          phone: '',
          current_designation: '',
          current_company: '',
          portfolio_url: ''
        };
      }
    }));

    // Get total count
    let countQuery = `
      SELECT COUNT(*) as total
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      WHERE j.client_id = $1
    `;
    
    let countParams = [clientId];
    let countParamCount = 2;

    if (status && status.trim() !== '') {
      countQuery += ` AND ja.status = $${countParamCount}`;
      countParams.push(status.trim());
      countParamCount++;
    }
    
    if (job_id && job_id.trim() !== '') {
      countQuery += ` AND ja.job_id = $${countParamCount}`;
      countParams.push(job_id.trim());
      countParamCount++;
    }

    if (search && search.trim() !== '') {
      const candidatesExist = await pool.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'candidates'
        )
      `);
      
      if (candidatesExist.rows[0].exists) {
        countQuery += ` AND EXISTS (
          SELECT 1 FROM candidates c 
          WHERE c.id = ja.user_id AND (
            c.first_name ILIKE $${countParamCount} OR 
            c.last_name ILIKE $${countParamCount} OR 
            c.email ILIKE $${countParamCount}
          )
        )`;
        countParams.push(`%${search.trim()}%`);
        countParamCount++;
      } else {
        countQuery += ` AND j.job_title ILIKE $${countParamCount}`;
        countParams.push(`%${search.trim()}%`);
        countParamCount++;
      }
    }
    
    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0]?.total) || 0;

    console.log(`Found ${total} total applications, returning ${applicationsWithDetails.length} for page ${page}`);

    res.json({
      success: true,
      data: applicationsWithDetails,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get client applications error:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   PUT /api/client/jobs/applications/:id/status
// @desc    Update application status
// @access  Private (Client)
router.put('/applications/:id/status', [
  param('id').isInt({ min: 1 }),
  body('status').isIn(['pending', 'shortlisted', 'interview', 'hired', 'rejected'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const clientId = req.user.clientId;
    const applicationId = req.params.id;
    const { status } = req.body;

    // Check if application belongs to client's job
    const checkQuery = `
      SELECT ja.id 
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      WHERE ja.id = $1 AND j.client_id = $2
    `;

    const checkResult = await pool.query(checkQuery, [applicationId, clientId]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or not authorized'
      });
    }

    // Check if updated_at column exists
    const columnsCheck = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'job_applications'
      AND column_name = 'updated_at'
    `);
    
    let updateQuery;
    if (columnsCheck.rows.length > 0) {
      // Column exists, include it in the update
      updateQuery = `
        UPDATE job_applications 
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
    } else {
      // Column doesn't exist, don't include it
      updateQuery = `
        UPDATE job_applications 
        SET status = $1
        WHERE id = $2
        RETURNING *
      `;
    }

    const updateResult = await pool.query(updateQuery, [status, applicationId]);

    // Get updated application with candidate and job details
    const detailsQuery = `
      SELECT 
        ja.*,
        j.job_title,
        j.job_type,
        j.salary_min,
        j.salary_max
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      WHERE ja.id = $1
    `;

    const detailsResult = await pool.query(detailsQuery, [applicationId]);
    
    const responseData = detailsResult.rows[0] || updateResult.rows[0];
    
    // Try to get candidate details if candidates table exists
    try {
      const candidatesExist = await pool.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'candidates'
        )
      `);
      
      if (candidatesExist.rows[0].exists && responseData.user_id) {
        const candidateResult = await pool.query(`
          SELECT 
            first_name,
            last_name,
            email,
            phone,
            current_designation,
            current_company,
            portfolio_url
          FROM candidates
          WHERE id = $1
        `, [responseData.user_id]);
        
        if (candidateResult.rows.length > 0) {
          responseData.first_name = candidateResult.rows[0].first_name;
          responseData.last_name = candidateResult.rows[0].last_name;
          responseData.email = candidateResult.rows[0].email;
          responseData.phone = candidateResult.rows[0].phone;
          responseData.current_designation = candidateResult.rows[0].current_designation;
          responseData.current_company = candidateResult.rows[0].current_company;
          responseData.portfolio_url = candidateResult.rows[0].portfolio_url;
        }
      }
    } catch (candidateError) {
      console.warn('Could not fetch candidate details:', candidateError.message);
    }

    res.json({
      success: true,
      data: responseData,
      message: 'Application status updated successfully'
    });

  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ================= JOBS STATS ROUTES =================

// Add this route BEFORE the /stats route
// @route   GET /api/client/jobs/stats/:clientId
// @desc    Get job statistics for a client by ID
// @access  Private (Client)
router.get('/stats/:clientId', [
  param('clientId').isInt({ min: 1 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const { clientId } = req.params;
    
    // Debug logging
    console.log('DEBUG - Requested clientId from URL:', clientId);
    console.log('DEBUG - req.user.clientId from JWT:', req.user?.clientId);
    
    // Get clientId from JWT token
    const jwtClientId = req.user.clientId;
    
    if (!jwtClientId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No client ID found in token'
      });
    }
    
    // IMPORTANT: Remove this strict check and use the JWT clientId instead
    // The client should only see their own stats, regardless of what ID they pass
    const effectiveClientId = jwtClientId; // Always use the ID from JWT
    
    console.log('DEBUG - Using effectiveClientId:', effectiveClientId);

    // Get job statistics
    const statsResult = await pool.query(`
      SELECT 
        COUNT(*) as total_jobs,
        COUNT(CASE WHEN job_status = 'active' AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE) THEN 1 END) as active_jobs,
        COUNT(CASE WHEN job_status = 'inactive' THEN 1 END) as inactive_jobs,
        COUNT(CASE WHEN job_status = 'draft' THEN 1 END) as draft_jobs,
        COUNT(CASE WHEN job_status = 'active' AND expiry_date < CURRENT_DATE THEN 1 END) as expired_jobs,
        COUNT(DISTINCT job_type) as job_types_count,
        COALESCE(SUM(vacancies), 0) as total_vacancies
      FROM jobs 
      WHERE client_id = $1
    `, [effectiveClientId]);

    // Get applications count
    const appsResult = await pool.query(`
      SELECT COUNT(*) as total_applications
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      WHERE j.client_id = $1
    `, [effectiveClientId]);

    const stats = statsResult.rows[0];
    const statsData = {
      total: Number(stats.total_jobs) || 0,
      active: Number(stats.active_jobs) || 0,
      inactive: Number(stats.inactive_jobs) || 0,
      draft: Number(stats.draft_jobs) || 0,
      expired: Number(stats.expired_jobs) || 0,
      applications: Number(appsResult.rows[0]?.total_applications) || 0,
      job_types: Number(stats.job_types_count) || 0,
      total_vacancies: Number(stats.total_vacancies) || 0
    };

    res.json({
      success: true,
      data: statsData
    });

  } catch (error) {
    console.error('Get job stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job statistics'
    });
  }
});

// @route   GET /api/client/jobs/stats
// @desc    Get job statistics for a client
// @access  Private (Client)
router.get('/stats', async (req, res) => {
  try {
    // Get clientId from JWT token
    const clientId = req.user.clientId;
    
    if (!clientId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No client ID found'
      });
    }

    console.log('DEBUG - /stats route using clientId:', clientId);

    // Get job statistics
    const statsResult = await pool.query(`
      SELECT 
        COUNT(*) as total_jobs,
        COUNT(CASE WHEN job_status = 'active' AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE) THEN 1 END) as active_jobs,
        COUNT(CASE WHEN job_status = 'inactive' THEN 1 END) as inactive_jobs,
        COUNT(CASE WHEN job_status = 'draft' THEN 1 END) as draft_jobs,
        COUNT(CASE WHEN job_status = 'active' AND expiry_date < CURRENT_DATE THEN 1 END) as expired_jobs,
        COUNT(DISTINCT job_type) as job_types_count,
        COALESCE(SUM(vacancies), 0) as total_vacancies
      FROM jobs 
      WHERE client_id = $1
    `, [clientId]);

    // Get applications count
    const appsResult = await pool.query(`
      SELECT COUNT(*) as total_applications
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      WHERE j.client_id = $1
    `, [clientId]);

    const stats = statsResult.rows[0];
    const statsData = {
      total: Number(stats.total_jobs) || 0,
      active: Number(stats.active_jobs) || 0,
      inactive: Number(stats.inactive_jobs) || 0,
      draft: Number(stats.draft_jobs) || 0,
      expired: Number(stats.expired_jobs) || 0,
      applications: Number(appsResult.rows[0]?.total_applications) || 0,
      job_types: Number(stats.job_types_count) || 0,
      total_vacancies: Number(stats.total_vacancies) || 0
    };

    res.json({
      success: true,
      data: statsData
    });

  } catch (error) {
    console.error('Get job stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job statistics'
    });
  }
});

// ================= CREATE JOB =================
// @route   POST /api/client/jobs
// @desc    Create a new job
// @access  Private (Client)
router.post('/', [
  body('job_title').trim().notEmpty().withMessage('Job title is required'),
  body('job_description').trim().notEmpty().withMessage('Job description is required'),
  body('job_type').optional().isIn(['full-time', 'part-time', 'contract', 'internship', 'remote']),
  body('employment_mode').optional().isIn(['on-site', 'remote', 'hybrid']),
  body('experience_required').optional().trim(),
  body('education_required').optional().trim(),
  body('salary_min').optional().isFloat({ min: 0 }),
  body('salary_max').optional().isFloat({ min: 0 }),
  body('vacancies').optional().isInt({ min: 1 }),
  body('job_status').optional().isIn(['draft', 'active', 'inactive']),
  body('expiry_date').optional().isISO8601(),
  body('category_ids').optional().isArray(),
  body('location_ids').optional().isArray(),
  body('skill_ids').optional().isArray()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const client = await pool.connect();

  try {
    // Get clientId from JWT token
    const clientId = req.user.clientId;
    if (!clientId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No client ID found'
      });
    }

    const {
      job_title,
      job_description,
      job_type = 'full-time',
      employment_mode = 'on-site',
      experience_required = '0-2 years',
      education_required = 'Bachelor',
      salary_min = 0,
      salary_max = 0,
      vacancies = 1,
      job_status = 'draft',
      expiry_date = null,
      category_ids = [1], // Default category
      location_ids = [1], // Default location
      skill_ids = []
    } = req.body;

    const is_active = job_status === 'active';

    await client.query('BEGIN');

    const jobResult = await client.query(`
      INSERT INTO jobs (
        client_id, job_title, job_description, job_type, employment_mode,
        experience_required, education_required, salary_min, salary_max,
        vacancies, job_status, is_active, expiry_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `, [
      clientId,
      job_title,
      job_description,
      job_type,
      employment_mode,
      experience_required,
      education_required,
      parseFloat(salary_min),
      parseFloat(salary_max),
      parseInt(vacancies),
      job_status,
      is_active,
      expiry_date
    ]);

    const newJob = jobResult.rows[0];
    const jobId = newJob.id;

    for (const categoryId of category_ids) {
      await client.query(`
        INSERT INTO job_category_map (job_id, category_id)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
      `, [jobId, categoryId]);
    }

    for (const locationId of location_ids) {
      await client.query(`
        INSERT INTO job_locations_map (job_id, location_id)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
      `, [jobId, locationId]);
    }

    for (const skillId of skill_ids) {
      await client.query(`
        INSERT INTO job_skills_map (job_id, skill_id)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
      `, [jobId, skillId]);
    }

    await client.query('COMMIT');

    const completeJob = await getJobWithRelations(jobId);
    
    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: completeJob
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  } finally {
    client.release();
  }
});

// @route   PUT /api/client/jobs/:id
// @desc    Update a job
// @access  Private (Client)
router.put('/:id', [
  param('id').isInt({ min: 1 }),
  body('job_title').optional().trim().notEmpty(),
  body('job_description').optional().trim().notEmpty(),
  body('job_type').optional().isIn(['full-time', 'part-time', 'contract', 'internship', 'remote']),
  body('employment_mode').optional().isIn(['on-site', 'remote', 'hybrid']),
  body('experience_required').optional().trim(),
  body('education_required').optional().trim(),
  body('salary_min').optional().isFloat({ min: 0 }),
  body('salary_max').optional().isFloat({ min: 0 }),
  body('vacancies').optional().isInt({ min: 1 }),
  body('job_status').optional().isIn(['draft', 'active', 'inactive']),
  body('expiry_date').optional().isISO8601(),
  body('category_ids').optional().isArray(),
  body('location_ids').optional().isArray(),
  body('skill_ids').optional().isArray()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    
    // Get clientId from JWT token
    const clientId = req.user.clientId;
    if (!clientId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No client ID found'
      });
    }
    
    const updateData = req.body;

    // Verify job belongs to client
    const verifyResult = await pool.query(
      `SELECT id FROM jobs WHERE id = $1 AND client_id = $2`,
      [id, clientId]
    );

    if (verifyResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Job not found or unauthorized access'
      });
    }

    // Start transaction
    await client.query('BEGIN');

    // Prepare update fields
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (updateData.job_title !== undefined) {
      updateFields.push(`job_title = $${paramCount}`);
      updateValues.push(updateData.job_title);
      paramCount++;
    }

    if (updateData.job_description !== undefined) {
      updateFields.push(`job_description = $${paramCount}`);
      updateValues.push(updateData.job_description);
      paramCount++;
    }

    if (updateData.job_type !== undefined) {
      updateFields.push(`job_type = $${paramCount}`);
      updateValues.push(updateData.job_type);
      paramCount++;
    }

    if (updateData.employment_mode !== undefined) {
      updateFields.push(`employment_mode = $${paramCount}`);
      updateValues.push(updateData.employment_mode);
      paramCount++;
    }

    if (updateData.experience_required !== undefined) {
      updateFields.push(`experience_required = $${paramCount}`);
      updateValues.push(updateData.experience_required);
      paramCount++;
    }

    if (updateData.education_required !== undefined) {
      updateFields.push(`education_required = $${paramCount}`);
      updateValues.push(updateData.education_required);
      paramCount++;
    }

    if (updateData.salary_min !== undefined) {
      updateFields.push(`salary_min = $${paramCount}`);
      updateValues.push(parseFloat(updateData.salary_min));
      paramCount++;
    }

    if (updateData.salary_max !== undefined) {
      updateFields.push(`salary_max = $${paramCount}`);
      updateValues.push(parseFloat(updateData.salary_max));
      paramCount++;
    }

    if (updateData.vacancies !== undefined) {
      updateFields.push(`vacancies = $${paramCount}`);
      updateValues.push(parseInt(updateData.vacancies));
      paramCount++;
    }

    if (updateData.job_status !== undefined) {
      updateFields.push(`job_status = $${paramCount}`);
      updateValues.push(updateData.job_status);
      paramCount++;
      
      // Update is_active based on job_status
      updateFields.push(`is_active = $${paramCount}`);
      updateValues.push(updateData.job_status === 'active');
      paramCount++;
    }

    if (updateData.expiry_date !== undefined) {
      updateFields.push(`expiry_date = $${paramCount}`);
      updateValues.push(updateData.expiry_date || null);
      paramCount++;
    }

    // Add updated_at timestamp
    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

    if (updateFields.length > 0) {
      updateValues.push(id, clientId);
      const updateQuery = `
        UPDATE jobs 
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount} AND client_id = $${paramCount + 1}
        RETURNING *
      `;

      await client.query(updateQuery, updateValues);
    }

    // Update categories if provided
    if (updateData.category_ids !== undefined) {
      await client.query(`DELETE FROM job_category_map WHERE job_id = $1`, [id]);
      for (const categoryId of updateData.category_ids) {
        await client.query(`
          INSERT INTO job_category_map (job_id, category_id)
          VALUES ($1, $2)
          ON CONFLICT DO NOTHING
        `, [id, categoryId]);
      }
    }

    // Update locations if provided
    if (updateData.location_ids !== undefined) {
      await client.query(`DELETE FROM job_locations_map WHERE job_id = $1`, [id]);
      for (const locationId of updateData.location_ids) {
        await client.query(`
          INSERT INTO job_locations_map (job_id, location_id)
          VALUES ($1, $2)
          ON CONFLICT DO NOTHING
        `, [id, locationId]);
      }
    }

    // Update skills if provided
    if (updateData.skill_ids !== undefined) {
      await client.query(`DELETE FROM job_skills_map WHERE job_id = $1`, [id]);
      for (const skillId of updateData.skill_ids) {
        await client.query(`
          INSERT INTO job_skills_map (job_id, skill_id)
          VALUES ($1, $2)
          ON CONFLICT DO NOTHING
        `, [id, skillId]);
      }
    }

    await client.query('COMMIT');

    // Get updated job with relations
    const updatedJob = await getJobWithRelations(id);

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update job'
    });
  } finally {
    client.release();
  }
});

// @route   DELETE /api/client/jobs/:id
// @desc    Delete a job
// @access  Private (Client)
router.delete('/:id', [
  param('id').isInt({ min: 1 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    
    // Get clientId from JWT token
    const clientId = req.user.clientId;
    if (!clientId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No client ID found'
      });
    }

    // Start transaction
    await client.query('BEGIN');

    // Check for existing applications
    const applicationsResult = await client.query(
      `SELECT COUNT(*) FROM job_applications WHERE job_id = $1`,
      [id]
    );

    const applicationsCount = parseInt(applicationsResult.rows[0].count);

    if (applicationsCount > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Cannot delete job with ${applicationsCount} application(s). Please archive instead.`
      });
    }

    // Delete associated mappings
    await client.query(`DELETE FROM job_category_map WHERE job_id = $1`, [id]);
    await client.query(`DELETE FROM job_locations_map WHERE job_id = $1`, [id]);
    await client.query(`DELETE FROM job_skills_map WHERE job_id = $1`, [id]);

    // Delete the job
    const deleteResult = await client.query(
      `DELETE FROM jobs WHERE id = $1 AND client_id = $2 RETURNING id, job_title`,
      [id, clientId]
    );

    if (deleteResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Job not found or unauthorized access'
      });
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job'
    });
  } finally {
    client.release();
  }
});

// @route   GET /api/client/jobs/applications/count
// @desc    Get applications count for specific jobs
// @access  Private (Client)
router.get('/applications/count', [
  query('job_ids').isString()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  try {
    const { job_ids } = req.query;
    const jobIds = job_ids.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    
    if (jobIds.length === 0) {
      return res.json({
        success: true,
        data: {}
      });
    }

    // Get clientId from JWT token
    const clientId = req.user.clientId;
    if (!clientId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No client ID found'
      });
    }
    
    // Verify all jobs belong to the client
    const placeholders = jobIds.map((_, index) => `$${index + 2}`).join(',');
    const verifyQuery = `
      SELECT id FROM jobs WHERE id IN (${placeholders}) AND client_id = $1
    `;
    
    const verifyResult = await pool.query(verifyQuery, [clientId, ...jobIds]);
    
    const validJobIds = verifyResult.rows.map(row => row.id);
    const validPlaceholders = validJobIds.map((_, index) => `$${index + 1}`).join(',');

    const query = `
      SELECT 
        job_id,
        COUNT(*) as applications_count
      FROM job_applications
      WHERE job_id IN (${validPlaceholders})
      GROUP BY job_id
    `;

    const result = await pool.query(query, validJobIds);
    
    const counts = {};
    result.rows.forEach(row => {
      counts[row.job_id] = parseInt(row.applications_count);
    });

    res.json({
      success: true,
      data: counts
    });

  } catch (error) {
    console.error('Get applications count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications count'
    });
  }
});

// Helper function to get job with all relations
async function getJobWithRelations(jobId) {
  // Get job basic info
  const jobResult = await pool.query('SELECT * FROM jobs WHERE id = $1', [jobId]);
  if (jobResult.rows.length === 0) return null;
  
  const job = jobResult.rows[0];

  // Get categories
  const categoryResult = await pool.query(`
    SELECT jc.id, jc.category_name 
    FROM job_category_map jcm
    JOIN job_categories jc ON jcm.category_id = jc.id
    WHERE jcm.job_id = $1
  `, [jobId]);

  // Get locations
  const locationResult = await pool.query(`
    SELECT l.id, l.city_name, l.country_name 
    FROM job_locations_map jlm
    JOIN locations l ON jlm.location_id = l.id
    WHERE jlm.job_id = $1
  `, [jobId]);

  // Get skills
  const skillsResult = await pool.query(`
    SELECT s.id, s.skill_name 
    FROM job_skills_map jsm
    JOIN skills s ON jsm.skill_id = s.id
    WHERE jsm.job_id = $1
  `, [jobId]);

  // Get applications count
  const appsResult = await pool.query(
    'SELECT COUNT(*) FROM job_applications WHERE job_id = $1',
    [jobId]
  );

  return {
    ...job,
    categories: categoryResult.rows,
    locations: locationResult.rows,
    skills: skillsResult.rows,
    applications_count: parseInt(appsResult.rows[0].count) || 0
  };
}

export default router;