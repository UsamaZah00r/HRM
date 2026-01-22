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

// @route   GET /api/candidate/dashboard
// @desc    Get candidate dashboard data
// @access  Private (Candidate)
router.get('/dashboard', async (req, res) => {
  try {
    const candidateId = req.user.id;

    // Get candidate info
    const candidateResult = await pool.query(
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

    // Get stats
    const statsResult = await pool.query(
      `SELECT 
        COUNT(*) as total_applications,
        SUM(CASE WHEN ja.candidate_status_id = $1 THEN 1 ELSE 0 END) as pending_applications,
        SUM(CASE WHEN ja.candidate_status_id IN (
          SELECT id FROM candidates WHERE status = 'shortlisted'
        ) THEN 1 ELSE 0 END) as shortlisted_applications,
        SUM(CASE WHEN ja.candidate_status_id IN (
          SELECT id FROM candidates WHERE status = 'rejected'
        ) THEN 1 ELSE 0 END) as rejected_applications,
        (SELECT COUNT(*) FROM jobs WHERE job_status = 'active') as active_jobs
       FROM job_applications ja
       WHERE ja.user_id = $1`,
      [candidateId]
    );

    // Get recent applications
    const recentAppsResult = await pool.query(
      `SELECT ja.*, j.job_title, j.job_type, j.company_name,
              c.company_name as client_company_name
       FROM job_applications ja
       JOIN jobs j ON ja.job_id = j.id
       JOIN clients cl ON j.client_id = cl.id
       JOIN clients_requests c ON cl.request_id = c.id
       WHERE ja.user_id = $1
       ORDER BY ja.applied_at DESC
       LIMIT 5`,
      [candidateId]
    );

    // Get recommended jobs (based on skills and experience)
    const recommendedJobsResult = await pool.query(
      `SELECT j.*, c.company_name,
              (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id) as total_applicants
       FROM jobs j
       JOIN clients cl ON j.client_id = cl.id
       JOIN clients_requests c ON cl.request_id = c.id
       WHERE j.job_status = 'active'
       AND j.expiry_date >= CURRENT_DATE
       AND NOT EXISTS (
         SELECT 1 FROM job_applications 
         WHERE job_id = j.id AND user_id = $1
       )
       ORDER BY j.created_at DESC
       LIMIT 10`,
      [candidateId]
    );

    // Get application status
    const statusResult = await pool.query(
      'SELECT status FROM candidate_aplication_status WHERE candidate_id = $1',
      [candidateId]
    );

    res.json({
      success: true,
      data: {
        candidate,
        stats: statsResult.rows[0] || {
          total_applications: 0,
          pending_applications: 0,
          shortlisted_applications: 0,
          rejected_applications: 0,
          active_jobs: 0
        },
        recentApplications: recentAppsResult.rows,
        recommendedJobs: recommendedJobsResult.rows,
        applicationStatus: statusResult.rows[0]?.status || 'pending'
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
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
    const candidateResult = await pool.query(
      'SELECT * FROM candidates WHERE id = $1',
      [candidateId]
    );

    if (candidateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    // Get all related profile data
    const [
      personalInfo,
      familyInfo,
      bankInfo,
      vehicleInfo,
      education,
      experience,
      projects,
      skills
    ] = await Promise.all([
      pool.query('SELECT * FROM candidate_personal_info WHERE candidate_id = $1', [candidateId]),
      pool.query('SELECT * FROM candidate_family_info WHERE candidate_id = $1', [candidateId]),
      pool.query('SELECT * FROM candidate_bank_info WHERE candidate_id = $1', [candidateId]),
      pool.query('SELECT * FROM candidate_vehicle_info WHERE candidate_id = $1', [candidateId]),
      pool.query('SELECT * FROM candidate_education WHERE candidate_id = $1 ORDER BY end_date DESC', [candidateId]),
      pool.query('SELECT * FROM candidate_experiences WHERE candidate_id = $1 ORDER BY end_date DESC', [candidateId]),
      pool.query('SELECT * FROM candidate_projects WHERE candidate_id = $1 ORDER BY end_date DESC', [candidateId]),
      pool.query(`
        SELECT s.skill_name, csm.proficiency_level
        FROM candidate_skills_map csm
        JOIN skills s ON csm.candidate_skill_id = s.id
        WHERE csm.candidate_id = $1
      `, [candidateId])
    ]);

    res.json({
      success: true,
      data: {
        basicInfo: candidateResult.rows[0],
        personalInfo: personalInfo.rows[0] || null,
        familyInfo: familyInfo.rows[0] || null,
        bankInfo: bankInfo.rows[0] || null,
        vehicleInfo: vehicleInfo.rows[0] || null,
        education: education.rows,
        experience: experience.rows,
        projects: projects.rows,
        skills: skills.rows
      }
    });

  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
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

    const result = await pool.query(query, updateValues);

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
    await pool.query(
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
    const existingInfo = await pool.query(
      'SELECT id FROM candidate_personal_info WHERE candidate_id = $1',
      [candidateId]
    );

    if (existingInfo.rows.length > 0) {
      // Update existing record
      const result = await pool.query(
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
      const result = await pool.query(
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

    const result = await pool.query(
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

    const result = await pool.query(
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
    const { page = 1, limit = 10, search = '', category = '' } = req.query;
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

    const result = await pool.query(query, queryParams);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) 
      FROM jobs j
      JOIN clients cl ON j.client_id = cl.id
      JOIN clients_requests c ON cl.request_id = c.id
      WHERE j.job_status = 'active'
      AND j.expiry_date >= CURRENT_DATE
      ${search ? `AND (
        j.job_title ILIKE $1 OR 
        j.job_description ILIKE $1 OR
        c.company_name ILIKE $1
      )` : ''}
    `;
    
    const countParams = search ? [`%${search}%`] : [];
    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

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
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/jobs/:id/apply
// @desc    Apply for a job
// @access  Private (Candidate)
router.post('/jobs/:id/apply', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const jobId = req.params.id;

    // Check if job exists and is active
    const jobCheck = await pool.query(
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
    const existingApplication = await pool.query(
      'SELECT id FROM job_applications WHERE user_id = $1 AND job_id = $2',
      [candidateId, jobId]
    );

    if (existingApplication.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Already applied for this job'
      });
    }

    // Create application
    const result = await pool.query(
      `INSERT INTO job_applications (user_id, job_id, candidate_status_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [candidateId, jobId, candidateId]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Application submitted successfully'
    });

  } catch (error) {
    console.error('Job application error:', error);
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

    let query = `
      SELECT ja.*, j.job_title, j.job_type, j.salary_min, j.salary_max,
             c.company_name, c.company_logo,
             cas.status as application_status
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      JOIN clients cl ON j.client_id = cl.id
      JOIN clients_requests c ON cl.request_id = c.id
      LEFT JOIN candidate_aplication_status cas ON ja.candidate_status_id = cas.candidate_id
      WHERE ja.user_id = $1
    `;
    
    const queryParams = [candidateId];
    let paramCount = 2;

    if (status) {
      query += ` AND cas.status = $${paramCount}`;
      queryParams.push(status);
      paramCount++;
    }

    query += ` ORDER BY ja.applied_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(parseInt(limit), offset);

    const result = await pool.query(query, queryParams);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) 
      FROM job_applications ja
      LEFT JOIN candidate_aplication_status cas ON ja.candidate_status_id = cas.candidate_id
      WHERE ja.user_id = $1
      ${status ? 'AND cas.status = $2' : ''}
    `;
    
    const countParams = status ? [candidateId, status] : [candidateId];
    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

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
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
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

    const result = await pool.query(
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