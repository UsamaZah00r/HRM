import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { body, validationResult } from 'express-validator';
import pool from '../DB/db.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/candidates';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images, PDFs, and Word documents are allowed'));
    }
  }
});

// All candidate routes require candidate authentication
router.use(protect);
router.use(authorize('candidate'));

// Helper function for database queries with timeout
const queryWithTimeout = async (queryText, params, timeoutMs = 30000) => {
  const client = await pool.connect();
  try {
    // Set timeout for the query
    await client.query(`SET statement_timeout = ${timeoutMs}`);
    const result = await client.query(queryText, params);
    return result;
  } finally {
    client.release();
  }
};

// @route   GET /api/candidate/dashboard
// @desc    Get candidate dashboard data
// @access  Private (Candidate)
router.get('/dashboard', async (req, res) => {
  let client;
  try {
    const candidateId = req.user.id;
    
    // Get candidate info
    const candidateResult = await queryWithTimeout(
      'SELECT * FROM candidates WHERE id = $1',
      [candidateId]
    );

    if (candidateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const candidate = candidateResult.rows[0];

    // Get stats - simplified to avoid complex joins
    const statsResult = await queryWithTimeout(
      `SELECT 
        COUNT(*) as total_applications,
        SUM(CASE WHEN ja.status = 'pending' THEN 1 ELSE 0 END) as pending_applications,
        SUM(CASE WHEN ja.status = 'shortlisted' THEN 1 ELSE 0 END) as shortlisted_applications,
        SUM(CASE WHEN ja.status = 'rejected' THEN 1 ELSE 0 END) as rejected_applications,
        SUM(CASE WHEN ja.status = 'hired' THEN 1 ELSE 0 END) as hired_applications
       FROM job_applications ja
       WHERE ja.user_id = $1`,
      [candidateId]
    );

    // Get recent applications with simplified query
    const recentAppsResult = await queryWithTimeout(
      `SELECT ja.*, j.job_title, j.job_type
       FROM job_applications ja
       JOIN jobs j ON ja.job_id = j.id
       WHERE ja.user_id = $1
       ORDER BY ja.applied_at DESC
       LIMIT 5`,
      [candidateId]
    );

    // Get active jobs count
    const activeJobsResult = await queryWithTimeout(
      'SELECT COUNT(*) as active_jobs FROM jobs WHERE job_status = $1',
      ['active']
    );

    res.json({
      success: true,
      data: {
        candidate,
        stats: {
          ...statsResult.rows[0],
          active_jobs: parseInt(activeJobsResult.rows[0]?.active_jobs) || 0
        } || {
          total_applications: 0,
          pending_applications: 0,
          shortlisted_applications: 0,
          rejected_applications: 0,
          hired_applications: 0,
          active_jobs: 0
        },
        recentApplications: recentAppsResult.rows,
        recommendedJobs: [] // Return empty for now to speed up response
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/candidate/profile
// @desc    Get candidate complete profile
// @access  Private (Candidate)
router.get('/profile', async (req, res) => {
  try {
    const candidateId = req.user.id;

    // Get main candidate info
    const candidateResult = await queryWithTimeout(
      'SELECT * FROM candidates WHERE id = $1',
      [candidateId]
    );

    if (candidateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    // Get all related profile data - using simpler queries
    const basicInfo = candidateResult.rows[0];
    
    // Fetch additional data but don't block on failures
    const fetchOptionalData = async (query, params) => {
      try {
        const result = await queryWithTimeout(query, params);
        return result.rows;
      } catch (error) {
        console.warn('Optional data fetch failed:', error.message);
        return [];
      }
    };

    const [
      personalInfo,
      education,
      experience,
      skills
    ] = await Promise.all([
      fetchOptionalData('SELECT * FROM candidate_personal_info WHERE candidate_id = $1', [candidateId]),
      fetchOptionalData('SELECT * FROM candidate_education WHERE candidate_id = $1 ORDER BY end_date DESC LIMIT 5', [candidateId]),
      fetchOptionalData('SELECT * FROM candidate_experiences WHERE candidate_id = $1 ORDER BY end_date DESC LIMIT 5', [candidateId]),
      fetchOptionalData(`
        SELECT s.skill_name, csm.proficiency_level
        FROM candidate_skills_map csm
        JOIN skills s ON csm.candidate_skill_id = s.id
        WHERE csm.candidate_id = $1
        LIMIT 10
      `, [candidateId])
    ]);

    res.json({
      success: true,
      data: {
        basicInfo,
        personalInfo: personalInfo[0] || null,
        education: education,
        experience: experience,
        skills: skills
      }
    });

  } catch (error) {
    console.error('Profile error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   PUT /api/candidate/profile/basic
// @desc    Update candidate basic information
// @access  Private (Candidate)
router.put('/profile/basic', [
  body('firstName').optional().trim(),
  body('lastName').optional().trim(),
  body('phone').optional().trim(),
  body('currentDesignation').optional().trim(),
  body('currentCompany').optional().trim(),
  body('portfolioUrl').optional().isURL(),
  body('linkedinUrl').optional().isURL()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const {
      firstName,
      lastName,
      phone,
      currentDesignation,
      currentCompany,
      portfolioUrl,
      linkedinUrl
    } = req.body;

    // Build update query
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (firstName) {
      updateFields.push(`first_name = $${paramCount}`);
      updateValues.push(firstName);
      paramCount++;
    }
    
    if (lastName) {
      updateFields.push(`last_name = $${paramCount}`);
      updateValues.push(lastName);
      paramCount++;
    }
    
    if (phone !== undefined) {
      updateFields.push(`phone = $${paramCount}`);
      updateValues.push(phone);
      paramCount++;
    }
    
    if (currentDesignation) {
      updateFields.push(`current_designation = $${paramCount}`);
      updateValues.push(currentDesignation);
      paramCount++;
    }
    
    if (currentCompany) {
      updateFields.push(`current_company = $${paramCount}`);
      updateValues.push(currentCompany);
      paramCount++;
    }
    
    if (portfolioUrl !== undefined) {
      updateFields.push(`portfolio_url = $${paramCount}`);
      updateValues.push(portfolioUrl);
      paramCount++;
    }
    
    if (linkedinUrl !== undefined) {
      updateFields.push(`linkedin_url = $${paramCount}`);
      updateValues.push(linkedinUrl);
      paramCount++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateValues.push(candidateId);
    
    const query = `
      UPDATE candidates 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await queryWithTimeout(query, updateValues);

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/profile/photo
// @desc    Upload candidate photo
// @access  Private (Candidate)
router.post('/profile/photo', upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const candidateId = req.user.id;
    const photoPath = req.file.path;

    // Update candidate photo in database
    await queryWithTimeout(
      'UPDATE candidates SET photo = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [photoPath, candidateId]
    );

    res.json({
      success: true,
      message: 'Photo uploaded successfully',
      photoUrl: `/uploads/candidates/${req.file.filename}`
    });

  } catch (error) {
    console.error('Photo upload error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   POST /api/candidate/profile/personal
// @desc    Add/Update personal information
// @access  Private (Candidate)
router.post('/profile/personal', [
  body('dateOfBirth').optional().isDate(),
  body('religion').optional().trim(),
  body('cnicNo').optional().trim(),
  body('cnicIssueDate').optional().isDate(),
  body('cnicExpiryDate').optional().isDate(),
  body('homeTown').optional().trim(),
  body('city').optional().trim(),
  body('country').optional().trim(),
  body('postalCode').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const {
      dateOfBirth,
      religion,
      cnicNo,
      cnicIssueDate,
      cnicExpiryDate,
      homeTown,
      city,
      country,
      postalCode
    } = req.body;

    // Check if personal info already exists
    const existingInfo = await queryWithTimeout(
      'SELECT id FROM candidate_personal_info WHERE candidate_id = $1',
      [candidateId]
    );

    if (existingInfo.rows.length > 0) {
      // Update existing record
      const result = await queryWithTimeout(
        `UPDATE candidate_personal_info 
         SET date_of_birth = $1, religion = $2, cnic_no = $3, 
             cnic_issue_date = $4, cnic_expiry_date = $5,
             home_town = $6, city = $7, country = $8, postal_code = $9,
             updated_at = CURRENT_TIMESTAMP
         WHERE candidate_id = $10
         RETURNING *`,
        [
          dateOfBirth, religion, cnicNo, cnicIssueDate, cnicExpiryDate,
          homeTown, city, country, postalCode, candidateId
        ]
      );

      res.json({
        success: true,
        data: result.rows[0],
        message: 'Personal information updated'
      });
    } else {
      // Insert new record
      const result = await queryWithTimeout(
        `INSERT INTO candidate_personal_info (
          candidate_id, date_of_birth, religion, cnic_no, 
          cnic_issue_date, cnic_expiry_date, home_town, 
          city, country, postal_code
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          candidateId, dateOfBirth, religion, cnicNo, cnicIssueDate,
          cnicExpiryDate, homeTown, city, country, postalCode
        ]
      );

      res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Personal information added'
      });
    }

  } catch (error) {
    console.error('Personal info error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/education
// @desc    Add education record
// @access  Private (Candidate)
router.post('/education', [
  body('class').notEmpty().trim(),
  body('instituteName').notEmpty().trim(),
  body('marksObtained').isFloat({ min: 0 }),
  body('totalMarks').isFloat({ min: 0 }),
  body('startDate').isDate(),
  body('endDate').optional().isDate()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const {
      class: className,
      instituteName,
      marksObtained,
      totalMarks,
      startDate,
      endDate
    } = req.body;

    const result = await queryWithTimeout(
      `INSERT INTO candidate_education (
        candidate_id, class, institute_name, marks_obtained,
        total_marks, start_date, end_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        candidateId, className, instituteName, marksObtained,
        totalMarks, startDate, endDate
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Education record added successfully'
    });

  } catch (error) {
    console.error('Add education error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/experience
// @desc    Add experience record
// @access  Private (Candidate)
router.post('/experience', [
  body('jobTitle').notEmpty().trim(),
  body('companyName').notEmpty().trim(),
  body('location').optional().trim(),
  body('startDate').isDate(),
  body('endDate').optional().isDate(),
  body('isCurrentJob').optional().isBoolean(),
  body('description').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const {
      jobTitle,
      companyName,
      location,
      startDate,
      endDate,
      isCurrentJob,
      description
    } = req.body;

    const result = await queryWithTimeout(
      `INSERT INTO candidate_experiences (
        candidate_id, job_title, company_name, location,
        start_date, end_date, is_current_job, description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        candidateId, jobTitle, companyName, location,
        startDate, endDate, isCurrentJob || false, description
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Experience record added successfully'
    });

  } catch (error) {
    console.error('Add experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/candidate/jobs
// @desc    Get available jobs for candidate
// @access  Private (Candidate)
router.get('/jobs', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT j.*, c.company_name, 
             (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id) as total_applicants,
             EXISTS(SELECT 1 FROM job_applications WHERE job_id = j.id AND user_id = $1) as has_applied
      FROM jobs j
      JOIN clients cl ON j.client_id = cl.id
      JOIN clients_requests c ON cl.request_id = c.id
      WHERE j.job_status = 'active'
      AND j.expiry_date >= CURRENT_DATE
    `;
    
    const queryParams = [candidateId];
    let paramCount = 2;

    if (search) {
      query += ` AND (
        j.job_title ILIKE $${paramCount} OR 
        j.job_description ILIKE $${paramCount} OR
        c.company_name ILIKE $${paramCount}
      )`;
      queryParams.push(`%${search}%`);
      paramCount++;
    }

    // Add pagination
    query += ` ORDER BY j.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(parseInt(limit), offset);

    const result = await queryWithTimeout(query, queryParams);

    // Get total count with simpler query
    let countQuery = `
      SELECT COUNT(*) as total
      FROM jobs j
      JOIN clients cl ON j.client_id = cl.id
      JOIN clients_requests c ON cl.request_id = c.id
      WHERE j.job_status = 'active'
      AND j.expiry_date >= CURRENT_DATE
    `;
    
    let countParams = [];
    if (search) {
      countQuery += ` AND (
        j.job_title ILIKE $1 OR 
        j.job_description ILIKE $1 OR
        c.company_name ILIKE $1
      )`;
      countParams = [`%${search}%`];
    }
    
    const countResult = await queryWithTimeout(countQuery, countParams);
    const total = parseInt(countResult.rows[0]?.total) || 0;

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get jobs error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/jobs/:id/apply
// @desc    Apply for a job (One-click apply)
// @access  Private (Candidate)
router.post('/jobs/:id/apply', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const jobId = req.params.id;

    // Check if job exists and is active
    const jobCheck = await queryWithTimeout(
      `SELECT j.* FROM jobs j
       WHERE j.id = $1 
       AND j.job_status = 'active'
       AND j.expiry_date >= CURRENT_DATE`,
      [jobId]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Job not found or not active'
      });
    }

    // Check if already applied
    const existingApplication = await queryWithTimeout(
      'SELECT id, status FROM job_applications WHERE user_id = $1 AND job_id = $2',
      [candidateId, jobId]
    );

    if (existingApplication.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Already applied for this job',
        data: {
          hasApplied: true,
          status: existingApplication.rows[0].status
        }
      });
    }

    // Check database schema
    const columnCheck = await queryWithTimeout(`
      SELECT column_name, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'job_applications' 
      AND column_name = 'candidate_status_id'
    `);

    let query;
    let queryParams;

    if (columnCheck.rows.length > 0 && columnCheck.rows[0].is_nullable === 'NO') {
      // Column exists and is NOT NULL
      query = `
        INSERT INTO job_applications (user_id, job_id, candidate_status_id, status, applied_at)
        VALUES ($1, $2, $3, 'pending', CURRENT_TIMESTAMP)
        RETURNING *
      `;
      queryParams = [candidateId, jobId, candidateId];
    } else {
      // Column doesn't exist or is nullable
      query = `
        INSERT INTO job_applications (user_id, job_id, status, applied_at)
        VALUES ($1, $2, 'pending', CURRENT_TIMESTAMP)
        RETURNING *
      `;
      queryParams = [candidateId, jobId];
    }

    const result = await queryWithTimeout(query, queryParams);

    res.status(201).json({
      success: true,
      data: {
        ...result.rows[0],
        hasApplied: true,
        job_title: jobCheck.rows[0].job_title,
        company_name: jobCheck.rows[0].company_name
      },
      message: 'Application submitted successfully!'
    });

  } catch (error) {
    console.error('Job application error:', error);
    
    if (error.code === '23502') { // NOT NULL violation
      return res.status(500).json({
        success: false,
        message: 'Database constraint error. Please contact support.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/candidate/jobs/:id
// @desc    Get specific job details
// @access  Private (Candidate)
router.get('/jobs/:id', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const jobId = req.params.id;

    const query = `
      SELECT j.*, c.company_name,
             (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id) as total_applicants,
             EXISTS(SELECT 1 FROM job_applications WHERE job_id = j.id AND user_id = $1) as has_applied,
             (SELECT status FROM job_applications WHERE job_id = j.id AND user_id = $1) as application_status
      FROM jobs j
      JOIN clients cl ON j.client_id = cl.id
      JOIN clients_requests c ON cl.request_id = c.id
      WHERE j.id = $2
      AND j.job_status = 'active'
    `;

    const result = await queryWithTimeout(query, [candidateId, jobId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Get job details error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/candidate/applications
// @desc    Get candidate's job applications
// @access  Private (Candidate)
router.get('/applications', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const { page = 1, limit = 10, status = '' } = req.query;
    const offset = (page - 1) * limit;

    console.log(`Fetching applications for candidate ${candidateId}, status: "${status}"`);

    // FIRST, let's check what columns exist in the jobs table
    const columnsCheck = await queryWithTimeout(
      `SELECT column_name FROM information_schema.columns 
       WHERE table_name = 'jobs' 
       AND (column_name LIKE '%city%' OR column_name LIKE '%address%' OR column_name LIKE '%location%')
       ORDER BY column_name`,
      []
    );
    
    console.log('Available location-related columns in jobs table:', columnsCheck.rows);

    let locationField = 'cr.city'; // Default to company city
    
    // Check if we found any location-related columns
    if (columnsCheck.rows.length > 0) {
      const columnNames = columnsCheck.rows.map(row => row.column_name);
      
      // Priority order for location fields
      if (columnNames.includes('city')) {
        locationField = 'j.city';
      } else if (columnNames.includes('job_location')) {
        locationField = 'j.job_location';
      } else if (columnNames.includes('location')) {
        locationField = 'j.location';
      } else if (columnNames.includes('address')) {
        locationField = 'j.address';
      }
    }

    // FIXED QUERY - Using safe field names and proper joins
    let query = `
      SELECT 
        ja.id,
        ja.job_id,
        ja.status,
        ja.applied_at,
        j.job_title,
        j.job_type,
        j.salary_min,
        j.salary_max,
        ${locationField} as location,
        cr.company_name,
        cr.city as company_city,
        cr.state as company_state
      FROM job_applications ja
      INNER JOIN jobs j ON ja.job_id = j.id
      INNER JOIN clients cl ON j.client_id = cl.id
      INNER JOIN clients_requests cr ON cl.request_id = cr.id
      WHERE ja.user_id = $1
    `;
    
    const queryParams = [candidateId];
    let paramCount = 2;

    // Only filter by status if it's provided and not empty
    if (status && status.trim() !== '') {
      query += ` AND ja.status = $${paramCount}`;
      queryParams.push(status.trim());
      paramCount++;
    }

    query += ` ORDER BY ja.applied_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(parseInt(limit), offset);

    console.log('Executing query with params:', queryParams);
    console.log('Query:', query);
    
    const result = await queryWithTimeout(query, queryParams, 15000);

    // Format the location field
    const formattedApplications = result.rows.map(app => {
      // Build location string from available data
      let location = app.location || 'Not specified';
      if (app.company_state && location !== 'Not specified' && app.company_state !== location) {
        location += `, ${app.company_state}`;
      }
      
      return {
        id: app.id,
        job_id: app.job_id,
        job_title: app.job_title || 'Unknown Job',
        company_name: app.company_name || 'Unknown Company',
        status: app.status || 'pending',
        job_type: app.job_type || 'Full-time',
        salary_min: app.salary_min,
        salary_max: app.salary_max,
        location: location,
        applied_at: app.applied_at
      };
    });

    // Get total count
    let countQuery = `
      SELECT COUNT(*) as total
      FROM job_applications ja
      WHERE ja.user_id = $1
    `;
    
    let countParams = [candidateId];
    if (status && status.trim() !== '') {
      countQuery += ` AND ja.status = $2`;
      countParams.push(status.trim());
    }
    
    const countResult = await queryWithTimeout(countQuery, countParams, 10000);
    const total = parseInt(countResult.rows[0]?.total) || 0;

    console.log(`Found ${total} total applications, returning ${formattedApplications.length} for page ${page}`);

    res.json({
      success: true,
      data: formattedApplications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get applications error:', error.message);
    console.error('Error stack:', error.stack);
    
    // Check if it's a timeout error
    if (error.message.includes('timeout') || error.message.includes('time out')) {
      return res.status(408).json({
        success: false,
        message: 'Request timeout. Please try again.'
      });
    }
    
    // If there's still a column error, try a simpler query
    if (error.message.includes('column') && error.message.includes('does not exist')) {
      console.log('Trying alternative simpler query...');
      
      try {
        const candidateId = req.user.id;
        const { page = 1, limit = 10, status = '' } = req.query;
        const offset = (page - 1) * limit;
        
        // SIMPLEST possible query
        let altQuery = `
          SELECT 
            ja.id,
            ja.job_id,
            ja.status,
            ja.applied_at,
            j.job_title,
            j.job_type,
            j.salary_min,
            j.salary_max,
            cr.company_name
          FROM job_applications ja
          JOIN jobs j ON ja.job_id = j.id
          JOIN clients cl ON j.client_id = cl.id
          JOIN clients_requests cr ON cl.request_id = cr.id
          WHERE ja.user_id = $1
        `;
        
        const altParams = [candidateId];
        let altParamCount = 2;
        
        if (status && status.trim() !== '') {
          altQuery += ` AND ja.status = $${altParamCount}`;
          altParams.push(status.trim());
          altParamCount++;
        }
        
        altQuery += ` ORDER BY ja.applied_at DESC LIMIT $${altParamCount} OFFSET $${altParamCount + 1}`;
        altParams.push(parseInt(limit), offset);
        
        const altResult = await queryWithTimeout(altQuery, altParams);
        
        // Add default location
        const formattedAltApps = altResult.rows.map(app => ({
          ...app,
          location: 'Remote' // Default value
        }));
        
        // Get count
        let countQuery = `
          SELECT COUNT(*) as total
          FROM job_applications ja
          WHERE ja.user_id = $1
        `;
        
        let countParams = [candidateId];
        if (status && status.trim() !== '') {
          countQuery += ` AND ja.status = $2`;
          countParams.push(status.trim());
        }
        
        const countResult = await queryWithTimeout(countQuery, countParams);
        const total = parseInt(countResult.rows[0]?.total) || 0;
        
        return res.json({
          success: true,
          data: formattedAltApps,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        });
      } catch (altError) {
        console.error('Alternative query also failed:', altError.message);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   DELETE /api/candidate/application/:id
// @desc    Withdraw job application
// @access  Private (Candidate)
router.delete('/application/:id', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const applicationId = req.params.id;

    const result = await queryWithTimeout(
      `DELETE FROM job_applications 
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [applicationId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or not authorized'
      });
    }

    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });

  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;