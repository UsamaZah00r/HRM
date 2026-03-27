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
    let uploadDir = 'uploads/candidates';
    
    // Different directories for different file types
    if (file.fieldname === 'cv') {
      uploadDir = 'uploads/candidates/cvs';
    } else if (file.fieldname === 'photo') {
      uploadDir = 'uploads/candidates/photos';
    } else {
      uploadDir = 'uploads/candidates';
    }
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    // Sanitize filename
    const sanitizedName = file.originalname
      .replace(ext, '')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 50);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter for CV uploads
const cvFileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  // Check MIME types
  const allowedMimeTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedMimeTypes.includes(file.mimetype) && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, and DOCX files are allowed for CV'));
  }
};

// Combined file filter for different field names
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'photo') {
    // Photo filter
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, JPG, PNG, GIF) are allowed for photos'));
    }
  } else if (file.fieldname === 'cv') {
    // CV filter
    return cvFileFilter(req, file, cb);
  } else {
    cb(new Error('Invalid field name'));
  }
};

// Configure multer with different limits for different files
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit for CV
  },
  fileFilter: fileFilter
});

// Create separate upload handlers
const uploadPhoto = upload.single('photo');
const uploadCV = upload.single('cv');

// All candidate routes require candidate authentication
router.use(protect);
router.use(authorize('candidate'));

// Helper function to convert empty strings to null for date fields
const processDateField = (dateValue) => {
  if (!dateValue || dateValue === '' || dateValue === 'null' || dateValue === 'undefined') {
    return null;
  }
  
  // Check if it's a valid date
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) {
    return null;
  }
  
  return dateValue;
};

// Helper function to wake up the database (for Neon free tier)
const wakeUpDatabase = async () => {
  try {
    console.log('🔄 Attempting to wake up database...');
    await queryWithTimeout('SELECT 1', [], 5000);
    console.log('✅ Database is awake');
    return true;
  } catch (error) {
    console.warn('⚠️ Database wake-up failed:', error.message);
    return false;
  }
};

// Helper function for database queries with timeout and retry
const queryWithTimeout = async (queryText, params, timeoutMs = 10000) => {
  const maxRetries = 2;
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const client = await pool.connect();
    try {
      // Set timeout for the query
      await client.query(`SET statement_timeout = ${timeoutMs}`);
      const result = await client.query(queryText, params);
      return result;
    } catch (error) {
      lastError = error;
      console.warn(`Query attempt ${attempt} failed:`, error.message);
      
      // If it's a timeout or connection error and we have retries left, wait and retry
      if (attempt < maxRetries && (
        error.message.includes('timeout') || 
        error.message.includes('connect') ||
        error.code === 'ETIMEDOUT' ||
        error.code === 'ECONNREFUSED'
      )) {
        console.log(`Retrying in ${attempt * 1000}ms...`);
        await new Promise(resolve => setTimeout(resolve, attempt * 1000));
        continue;
      }
      
      throw error;
    } finally {
      client.release();
    }
  }
  
  throw lastError;
};

// @route   GET /api/candidate/health
// @desc    Check database connectivity
// @access  Private (Candidate)
router.get('/health', async (req, res) => {
  try {
    // Simple query to test database connectivity
    const result = await queryWithTimeout('SELECT 1 as test', [], 2000);
    
    res.json({
      success: true,
      message: 'Database connection healthy',
      data: { connected: true }
    });
  } catch (error) {
    console.error('Database health check failed:', error);
    res.status(503).json({
      success: false,
      message: 'Database connection failed',
      error: error.message
    });
  }
});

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

// @route   GET /api/candidate/test-basic
// @desc    Test basic profile update (for debugging)
// @access  Private (Candidate)
router.get('/test-basic', async (req, res) => {
  try {
    const candidateId = req.user.id;
    
    // Simple test query
    const result = await queryWithTimeout(
      'SELECT id, first_name, last_name, email, phone FROM candidates WHERE id = $1',
      [candidateId],
      5000
    );
    
    res.json({
      success: true,
      message: 'Basic test successful',
      data: result.rows[0] || null
    });
  } catch (error) {
    console.error('Test basic error:', error);
    res.status(500).json({
      success: false,
      message: 'Test failed',
      error: error.message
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
  body('portfolioUrl').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return /^https?:\/\/.+/.test(value); // Simple URL validation
  }).withMessage('Portfolio URL must be a valid URL'),
  body('linkedinUrl').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return /^https?:\/\/.+/.test(value); // Simple URL validation
  }).withMessage('LinkedIn URL must be a valid URL')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Basic profile validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array(),
      message: 'Validation failed'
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
router.post('/profile/photo', uploadPhoto, async (req, res) => {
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
      photoUrl: `/uploads/candidates/photos/${req.file.filename}`
    });

  } catch (error) {
    console.error('Photo upload error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/candidate/profile/cv
// @desc    Get CV information
// @access  Private (Candidate)
router.get('/profile/cv', async (req, res) => {
  try {
    const candidateId = req.user.id;

    const result = await queryWithTimeout(
      `SELECT cv_url, cv_original_name, cv_uploaded_at 
       FROM candidates 
       WHERE id = $1`,
      [candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const cvInfo = result.rows[0];
    
    // Construct full URL if cv_url exists
    if (cvInfo.cv_url) {
      cvInfo.cv_url = `/uploads/candidates/cvs/${cvInfo.cv_url.split('/').pop()}`;
    }

    res.json({
      success: true,
      data: cvInfo
    });

  } catch (error) {
    console.error('Get CV info error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/candidate/profile/cv
// @desc    Delete candidate CV
// @access  Private (Candidate)
router.delete('/profile/cv', async (req, res) => {
  try {
    const candidateId = req.user.id;

    // Get current CV path
    const result = await queryWithTimeout(
      'SELECT cv_url FROM candidates WHERE id = $1',
      [candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const cvPath = result.rows[0].cv_url;

    // Update database to remove CV reference
    await queryWithTimeout(
      `UPDATE candidates 
       SET cv_url = NULL, 
           cv_original_name = NULL,
           cv_uploaded_at = NULL,
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [candidateId]
    );

    // Delete the physical file if it exists
    if (cvPath && fs.existsSync(cvPath)) {
      try {
        fs.unlinkSync(cvPath);
      } catch (unlinkErr) {
        console.warn('Failed to delete CV file:', unlinkErr);
      }
    }

    res.json({
      success: true,
      message: 'CV deleted successfully'
    });

  } catch (error) {
    console.error('Delete CV error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});
// @route   GET /api/candidate/download/cv
// @desc    Download candidate CV
// @access  Private (Candidate)
router.get('/download/cv', async (req, res) => {
  try {
    const candidateId = req.user.id;

    const result = await queryWithTimeout(
      'SELECT cv_url, cv_original_name FROM candidates WHERE id = $1',
      [candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const cvPath = result.rows[0].cv_url;
    const originalName = result.rows[0].cv_original_name;

    if (!cvPath || !fs.existsSync(cvPath)) {
      return res.status(404).json({
        success: false,
        message: 'CV not found'
      });
    }

    // Set download headers
    res.download(cvPath, originalName || 'resume.pdf', (err) => {
      if (err) {
        console.error('CV download error:', err);
        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: 'Error downloading file'
          });
        }
      }
    });

  } catch (error) {
    console.error('Download CV error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});



// @route   POST /api/candidate/profile/cv
// @desc    Upload candidate CV/Resume
// @access  Private (Candidate)
router.post('/profile/cv', (req, res) => {
  console.log('📄 CV upload endpoint called');
  console.log('User from middleware:', req.user ? req.user.id : 'No user');
  console.log('Headers:', req.headers);
  
  uploadCV(req, res, async (err) => {
    if (err) {
      console.error('CV upload multer error:', err);
      return res.status(400).json({
        success: false,
        message: err.message || 'File upload failed'
      });
    }

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const candidateId = req.user.id;
      console.log('Uploading CV for candidate:', candidateId);
      console.log('File details:', {
        originalname: req.file.originalname,
        size: req.file.size,
        path: req.file.path
      });

      const cvPath = req.file.path;
      const originalName = req.file.originalname;

      // Check file size (10MB limit already enforced by multer)
      const fileSizeInMB = req.file.size / (1024 * 1024);
      if (fileSizeInMB > 10) {
        // Delete the uploaded file
        fs.unlinkSync(cvPath);
        return res.status(400).json({
          success: false,
          message: 'File size too large. Maximum size is 10MB'
        });
      }

      // Get old CV path to delete later
      const oldCVResult = await queryWithTimeout(
        'SELECT cv_url FROM candidates WHERE id = $1',
        [candidateId]
      );

      // Update candidate with CV information
      const result = await queryWithTimeout(
        `UPDATE candidates 
         SET cv_url = $1, 
             cv_original_name = $2,
             cv_uploaded_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP 
         WHERE id = $3
         RETURNING cv_url, cv_original_name, cv_uploaded_at`,
        [cvPath, originalName, candidateId]
      );

      // Delete old CV file if it exists and is different from new one
      if (oldCVResult.rows[0]?.cv_url && oldCVResult.rows[0].cv_url !== cvPath) {
        try {
          if (fs.existsSync(oldCVResult.rows[0].cv_url)) {
            fs.unlinkSync(oldCVResult.rows[0].cv_url);
          }
        } catch (unlinkErr) {
          console.warn('Failed to delete old CV file:', unlinkErr);
        }
      }

      // Construct URL for frontend access
      const cvUrl = `/uploads/candidates/cvs/${req.file.filename}`;

      res.json({
        success: true,
        data: {
          cv_url: cvUrl,
          cv_original_name: originalName,
          cv_uploaded_at: result.rows[0]?.cv_uploaded_at
        },
        message: 'CV uploaded successfully'
      });

    } catch (error) {
      console.error('CV upload database error:', error);
      
      // Delete the uploaded file if database update fails
      if (req.file && req.file.path && fs.existsSync(req.file.path)) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (unlinkErr) {
          console.warn('Failed to delete uploaded file:', unlinkErr);
        }
      }
      
      res.status(500).json({
        success: false,
        message: 'Server error while uploading CV'
      });
    }
  });
});

// @route   POST /api/candidate/profile/personal
// @desc    Add/Update personal information
// @access  Private (Candidate)
router.post('/profile/personal', [
  body('dateOfBirth').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value)); // Check if it's a valid date
  }).withMessage('Date of birth must be a valid date'),
  body('religion').optional().trim(),
  body('cnicNo').optional().trim(),
  body('cnicIssueDate').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value)); // Check if it's a valid date
  }).withMessage('CNIC issue date must be a valid date'),
  body('cnicExpiryDate').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value)); // Check if it's a valid date
  }).withMessage('CNIC expiry date must be a valid date'),
  body('homeTown').optional().trim(),
  body('city').optional().trim(),
  body('country').optional().trim(),
  body('postalCode').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Personal info validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array(),
      message: 'Validation failed'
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

    // Convert empty strings to null for date fields
    const processedDateOfBirth = processDateField(dateOfBirth);
    const processedCnicIssueDate = processDateField(cnicIssueDate);
    const processedCnicExpiryDate = processDateField(cnicExpiryDate);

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
          processedDateOfBirth, religion, cnicNo, processedCnicIssueDate, processedCnicExpiryDate,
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
          candidateId, processedDateOfBirth, religion, cnicNo, processedCnicIssueDate,
          processedCnicExpiryDate, homeTown, city, country, postalCode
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

// @route   POST /api/candidate/profile/family
// @desc    Add/Update family information
// @access  Private (Candidate)
router.post('/profile/family', [
  body('fatherName').optional().trim(),
  body('fatherContactNo').optional().trim(),
  body('fatherOccupation').optional().trim(),
  body('fatherCnicNo').optional().trim(),
  body('motherName').optional().trim(),
  body('motherContactNo').optional().trim(),
  body('motherOccupation').optional().trim(),
  body('motherCnicNo').optional().trim()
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
      fatherName,
      fatherContactNo,
      fatherOccupation,
      fatherCnicNo,
      motherName,
      motherContactNo,
      motherOccupation,
      motherCnicNo
    } = req.body;

    // Check if family info already exists
    const existingInfo = await queryWithTimeout(
      'SELECT id FROM candidate_family_info WHERE candidate_id = $1',
      [candidateId]
    );

    if (existingInfo.rows.length > 0) {
      // Update existing record
      const result = await queryWithTimeout(
        `UPDATE candidate_family_info 
         SET father_name = $1, father_contact_no = $2, father_occupation = $3, 
             father_cnic_no = $4, mother_name = $5, mother_contact_no = $6,
             mother_occupation = $7, mother_cnic_no = $8
         WHERE candidate_id = $9
         RETURNING *`,
        [
          fatherName, fatherContactNo, fatherOccupation, fatherCnicNo,
          motherName, motherContactNo, motherOccupation, motherCnicNo, candidateId
        ]
      );

      res.json({
        success: true,
        data: result.rows[0],
        message: 'Family information updated'
      });
    } else {
      // Insert new record
      const result = await queryWithTimeout(
        `INSERT INTO candidate_family_info (
          candidate_id, father_name, father_contact_no, father_occupation,
          father_cnic_no, mother_name, mother_contact_no, mother_occupation, mother_cnic_no
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          candidateId, fatherName, fatherContactNo, fatherOccupation,
          fatherCnicNo, motherName, motherContactNo, motherOccupation, motherCnicNo
        ]
      );

      res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Family information added'
      });
    }

  } catch (error) {
    console.error('Family info error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/profile/bank
// @desc    Add/Update bank information
// @access  Private (Candidate)
router.post('/profile/bank', [
  body('accountTitle').optional().trim(),
  body('bankName').optional().trim(),
  body('bankAccountNo').optional().trim(),
  body('branchCode').optional().trim(),
  body('bankAddress').optional().trim()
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
      accountTitle,
      bankName,
      bankAccountNo,
      branchCode,
      bankAddress
    } = req.body;

    // Check if bank info already exists
    const existingInfo = await queryWithTimeout(
      'SELECT id FROM candidate_bank_info WHERE candidate_id = $1',
      [candidateId]
    );

    if (existingInfo.rows.length > 0) {
      // Update existing record
      const result = await queryWithTimeout(
        `UPDATE candidate_bank_info 
         SET account_title = $1, bank_name = $2, bank_account_no = $3, 
             branch_code = $4, bank_address = $5
         WHERE candidate_id = $6
         RETURNING *`,
        [accountTitle, bankName, bankAccountNo, branchCode, bankAddress, candidateId]
      );

      res.json({
        success: true,
        data: result.rows[0],
        message: 'Bank information updated'
      });
    } else {
      // Insert new record
      const result = await queryWithTimeout(
        `INSERT INTO candidate_bank_info (
          candidate_id, account_title, bank_name, bank_account_no, branch_code, bank_address
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [candidateId, accountTitle, bankName, bankAccountNo, branchCode, bankAddress]
      );

      res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Bank information added'
      });
    }

  } catch (error) {
    console.error('Bank info error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/profile/vehicle
// @desc    Add/Update vehicle information
// @access  Private (Candidate)
router.post('/profile/vehicle', [
  body('vehicleType').optional().trim(),
  body('vehicleNo').optional().trim(),
  body('licenseNo').optional().trim()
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
      vehicleType,
      vehicleNo,
      licenseNo
    } = req.body;

    // Check if vehicle info already exists
    const existingInfo = await queryWithTimeout(
      'SELECT id FROM candidate_vehicle_info WHERE candidate_id = $1',
      [candidateId]
    );

    if (existingInfo.rows.length > 0) {
      // Update existing record
      const result = await queryWithTimeout(
        `UPDATE candidate_vehicle_info 
         SET vehicle_type = $1, vehicle_no = $2, license_no = $3
         WHERE candidate_id = $4
         RETURNING *`,
        [vehicleType, vehicleNo, licenseNo, candidateId]
      );

      res.json({
        success: true,
        data: result.rows[0],
        message: 'Vehicle information updated'
      });
    } else {
      // Insert new record
      const result = await queryWithTimeout(
        `INSERT INTO candidate_vehicle_info (
          candidate_id, vehicle_type, vehicle_no, license_no
        ) VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [candidateId, vehicleType, vehicleNo, licenseNo]
      );

      res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Vehicle information added'
      });
    }

  } catch (error) {
    console.error('Vehicle info error:', error);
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
  body('institute_name').notEmpty().trim(),
  body('marks_obtained').isFloat({ min: 0 }),
  body('total_marks').isFloat({ min: 0 }),
  body('start_date').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value));
  }).withMessage('End date must be a valid date')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Education validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const {
      class: className,
      institute_name: instituteName,
      marks_obtained: marksObtained,
      total_marks: totalMarks,
      start_date: startDate,
      end_date: endDate
    } = req.body;

    // Convert empty strings to null for date fields
    const processedStartDate = processDateField(startDate);
    const processedEndDate = processDateField(endDate);

    const result = await queryWithTimeout(
      `INSERT INTO candidate_education (
        candidate_id, class, institute_name, marks_obtained,
        total_marks, start_date, end_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        candidateId, className, instituteName, marksObtained,
        totalMarks, processedStartDate, processedEndDate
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
  body('job_title').notEmpty().trim(),
  body('company_name').notEmpty().trim(),
  body('location').optional().trim(),
  body('start_date').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value));
  }).withMessage('End date must be a valid date'),
  body('is_current_job').optional().isBoolean(),
  body('description').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Experience validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const {
      job_title: jobTitle,
      company_name: companyName,
      location,
      start_date: startDate,
      end_date: endDate,
      is_current_job: isCurrentJob,
      description
    } = req.body;

    // Convert empty strings to null for date fields
    const processedStartDate = processDateField(startDate);
    const processedEndDate = processDateField(endDate);

    const result = await queryWithTimeout(
      `INSERT INTO candidate_experiences (
        candidate_id, job_title, company_name, location,
        start_date, end_date, is_current_job, description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        candidateId, jobTitle, companyName, location,
        processedStartDate, processedEndDate, isCurrentJob || false, description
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

// @route   POST /api/candidate/projects
// @desc    Add project record
// @access  Private (Candidate)
router.post('/projects', [
  body('project_title').notEmpty().trim(),
  body('project_url').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return /^https?:\/\/.+/.test(value); // Simple URL validation
  }).withMessage('Project URL must be a valid URL'),
  body('description').optional().trim(),
  body('start_date').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value));
  }).withMessage('End date must be a valid date')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Projects validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const {
      project_title: projectTitle,
      project_url: projectUrl,
      description,
      start_date: startDate,
      end_date: endDate
    } = req.body;

    // Convert empty strings to null for date fields
    const processedStartDate = processDateField(startDate);
    const processedEndDate = processDateField(endDate);

    const result = await queryWithTimeout(
      `INSERT INTO candidate_projects (
        candidate_id, project_title, project_url, description,
        start_date, end_date
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [candidateId, projectTitle, projectUrl, description, processedStartDate, processedEndDate]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Project added successfully'
    });

  } catch (error) {
    console.error('Add project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/candidate/projects/:id
// @desc    Update project record
// @access  Private (Candidate)
router.put('/projects/:id', [
  body('project_title').notEmpty().trim(),
  body('project_url').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return /^https?:\/\/.+/.test(value); // Simple URL validation
  }).withMessage('Project URL must be a valid URL'),
  body('description').optional().trim(),
  body('start_date').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value));
  }).withMessage('End date must be a valid date')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Update projects validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const projectId = req.params.id;
    const {
      project_title: projectTitle,
      project_url: projectUrl,
      description,
      start_date: startDate,
      end_date: endDate
    } = req.body;

    // Convert empty strings to null for date fields
    const processedStartDate = processDateField(startDate);
    const processedEndDate = processDateField(endDate);

    const result = await queryWithTimeout(
      `UPDATE candidate_projects 
       SET project_title = $1, project_url = $2, description = $3,
           start_date = $4, end_date = $5
       WHERE id = $6 AND candidate_id = $7
       RETURNING *`,
      [projectTitle, projectUrl, description, processedStartDate, processedEndDate, projectId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Project updated successfully'
    });

  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/candidate/projects/:id
// @desc    Delete project record
// @access  Private (Candidate)
router.delete('/projects/:id', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const projectId = req.params.id;

    const result = await queryWithTimeout(
      'DELETE FROM candidate_projects WHERE id = $1 AND candidate_id = $2 RETURNING id',
      [projectId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });

  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/candidate/education/:id
// @desc    Update education record
// @access  Private (Candidate)
router.put('/education/:id', [
  body('class').notEmpty().trim(),
  body('institute_name').notEmpty().trim(),
  body('marks_obtained').isFloat({ min: 0 }),
  body('total_marks').isFloat({ min: 0 }),
  body('start_date').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value));
  }).withMessage('End date must be a valid date')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Update education validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const educationId = req.params.id;
    const {
      class: className,
      institute_name: instituteName,
      marks_obtained: marksObtained,
      total_marks: totalMarks,
      start_date: startDate,
      end_date: endDate
    } = req.body;

    // Convert empty strings to null for date fields
    const processedStartDate = processDateField(startDate);
    const processedEndDate = processDateField(endDate);

    const result = await queryWithTimeout(
      `UPDATE candidate_education 
       SET class = $1, institute_name = $2, marks_obtained = $3,
           total_marks = $4, start_date = $5, end_date = $6
       WHERE id = $7 AND candidate_id = $8
       RETURNING *`,
      [className, instituteName, marksObtained, totalMarks, processedStartDate, processedEndDate, educationId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Education record updated successfully'
    });

  } catch (error) {
    console.error('Update education error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/candidate/education/:id
// @desc    Delete education record
// @access  Private (Candidate)
router.delete('/education/:id', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const educationId = req.params.id;

    const result = await queryWithTimeout(
      'DELETE FROM candidate_education WHERE id = $1 AND candidate_id = $2 RETURNING id',
      [educationId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found'
      });
    }

    res.json({
      success: true,
      message: 'Education record deleted successfully'
    });

  } catch (error) {
    console.error('Delete education error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/candidate/experience/:id
// @desc    Update experience record
// @access  Private (Candidate)
router.put('/experience/:id', [
  body('job_title').notEmpty().trim(),
  body('company_name').notEmpty().trim(),
  body('location').optional().trim(),
  body('start_date').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().custom((value) => {
    if (!value || value === '') return true; // Allow empty strings
    return !isNaN(Date.parse(value));
  }).withMessage('End date must be a valid date'),
  body('is_current_job').optional().isBoolean(),
  body('description').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Update experience validation errors:', errors.array());
    console.log('Request body:', req.body);
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const candidateId = req.user.id;
    const experienceId = req.params.id;
    const {
      job_title: jobTitle,
      company_name: companyName,
      location,
      start_date: startDate,
      end_date: endDate,
      is_current_job: isCurrentJob,
      description
    } = req.body;

    // Convert empty strings to null for date fields
    const processedStartDate = processDateField(startDate);
    const processedEndDate = processDateField(endDate);

    const result = await queryWithTimeout(
      `UPDATE candidate_experiences 
       SET job_title = $1, company_name = $2, location = $3,
           start_date = $4, end_date = $5, is_current_job = $6, description = $7
       WHERE id = $8 AND candidate_id = $9
       RETURNING *`,
      [jobTitle, companyName, location, processedStartDate, processedEndDate, isCurrentJob || false, description, experienceId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Experience record not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Experience record updated successfully'
    });

  } catch (error) {
    console.error('Update experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/candidate/experience/:id
// @desc    Delete experience record
// @access  Private (Candidate)
router.delete('/experience/:id', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const experienceId = req.params.id;

    const result = await queryWithTimeout(
      'DELETE FROM candidate_experiences WHERE id = $1 AND candidate_id = $2 RETURNING id',
      [experienceId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Experience record not found'
      });
    }

    res.json({
      success: true,
      message: 'Experience record deleted successfully'
    });

  } catch (error) {
    console.error('Delete experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/candidate/skills
// @desc    Get candidate skills
// @access  Private (Candidate)
router.get('/skills', async (req, res) => {
  try {
    const candidateId = req.user.id;

    const result = await queryWithTimeout(
      `SELECT csm.id, s.skill_name, csm.proficiency_level
       FROM candidate_skills_map csm
       JOIN skills s ON csm.candidate_skill_id = s.id
       WHERE csm.candidate_id = $1
       ORDER BY s.skill_name`,
      [candidateId]
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/candidate/skills
// @desc    Add candidate skill
// @access  Private (Candidate)
router.post('/skills', [
  body('skillName').notEmpty().trim(),
  body('proficiencyLevel').optional().isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert'])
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
    const { skillName, proficiencyLevel } = req.body;

    // First, find or create the skill
    let skillResult = await queryWithTimeout(
      'SELECT id FROM skills WHERE skill_name = $1',
      [skillName]
    );

    let skillId;
    if (skillResult.rows.length === 0) {
      // Create new skill
      const newSkillResult = await queryWithTimeout(
        'INSERT INTO skills (skill_name) VALUES ($1) RETURNING id',
        [skillName]
      );
      skillId = newSkillResult.rows[0].id;
    } else {
      skillId = skillResult.rows[0].id;
    }

    // Check if candidate already has this skill
    const existingSkill = await queryWithTimeout(
      'SELECT id FROM candidate_skills_map WHERE candidate_id = $1 AND candidate_skill_id = $2',
      [candidateId, skillId]
    );

    if (existingSkill.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Skill already exists for this candidate'
      });
    }

    // Add skill to candidate
    const result = await queryWithTimeout(
      `INSERT INTO candidate_skills_map (candidate_id, candidate_skill_id, proficiency_level)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [candidateId, skillId, proficiencyLevel || 'Intermediate']
    );

    // Get the complete skill info
    const skillInfo = await queryWithTimeout(
      `SELECT csm.id, s.skill_name, csm.proficiency_level
       FROM candidate_skills_map csm
       JOIN skills s ON csm.candidate_skill_id = s.id
       WHERE csm.id = $1`,
      [result.rows[0].id]
    );

    res.status(201).json({
      success: true,
      data: skillInfo.rows[0],
      message: 'Skill added successfully'
    });

  } catch (error) {
    console.error('Add skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/candidate/skills/:id
// @desc    Update candidate skill proficiency
// @access  Private (Candidate)
router.put('/skills/:id', [
  body('proficiencyLevel').isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert'])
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
    const skillMapId = req.params.id;
    const { proficiencyLevel } = req.body;

    const result = await queryWithTimeout(
      `UPDATE candidate_skills_map 
       SET proficiency_level = $1
       WHERE id = $2 AND candidate_id = $3
       RETURNING id`,
      [proficiencyLevel, skillMapId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found'
      });
    }

    // Get updated skill info
    const skillInfo = await queryWithTimeout(
      `SELECT csm.id, s.skill_name, csm.proficiency_level
       FROM candidate_skills_map csm
       JOIN skills s ON csm.candidate_skill_id = s.id
       WHERE csm.id = $1`,
      [skillMapId]
    );

    res.json({
      success: true,
      data: skillInfo.rows[0],
      message: 'Skill updated successfully'
    });

  } catch (error) {
    console.error('Update skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/candidate/skills/:id
// @desc    Remove candidate skill
// @access  Private (Candidate)
router.delete('/skills/:id', async (req, res) => {
  try {
    const candidateId = req.user.id;
    const skillMapId = req.params.id;

    const result = await queryWithTimeout(
      'DELETE FROM candidate_skills_map WHERE id = $1 AND candidate_id = $2 RETURNING id',
      [skillMapId, candidateId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found'
      });
    }

    res.json({
      success: true,
      message: 'Skill removed successfully'
    });

  } catch (error) {
    console.error('Delete skill error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/candidate/profile/complete
// @desc    Get complete candidate profile with all sections
// @access  Private (Candidate)
router.get('/profile/complete', async (req, res) => {
  try {
    const candidateId = req.user.id;

    // Try to wake up database first (for Neon free tier)
    await wakeUpDatabase();

    // Get main candidate info with shorter timeout
    const candidateResult = await queryWithTimeout(
      'SELECT * FROM candidates WHERE id = $1',
      [candidateId],
      5000 // 5 second timeout
    );

    if (candidateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found'
      });
    }

    const basicInfo = candidateResult.rows[0];

    // Fetch profile sections with error handling for each
    const fetchSectionSafely = async (query, params, sectionName) => {
      try {
        const result = await queryWithTimeout(query, params, 3000); // 3 second timeout per query
        return result.rows;
      } catch (error) {
        console.warn(`Failed to fetch ${sectionName}:`, error.message);
        return [];
      }
    };

    const fetchSingleSectionSafely = async (query, params, sectionName) => {
      try {
        const result = await queryWithTimeout(query, params, 3000);
        return result.rows[0] || null;
      } catch (error) {
        console.warn(`Failed to fetch ${sectionName}:`, error.message);
        return null;
      }
    };

    // Fetch all profile sections with individual error handling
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
      fetchSingleSectionSafely('SELECT * FROM candidate_personal_info WHERE candidate_id = $1', [candidateId], 'personal info'),
      fetchSingleSectionSafely('SELECT * FROM candidate_family_info WHERE candidate_id = $1', [candidateId], 'family info'),
      fetchSingleSectionSafely('SELECT * FROM candidate_bank_info WHERE candidate_id = $1', [candidateId], 'bank info'),
      fetchSingleSectionSafely('SELECT * FROM candidate_vehicle_info WHERE candidate_id = $1', [candidateId], 'vehicle info'),
      fetchSectionSafely('SELECT * FROM candidate_education WHERE candidate_id = $1 ORDER BY end_date DESC', [candidateId], 'education'),
      fetchSectionSafely('SELECT * FROM candidate_experiences WHERE candidate_id = $1 ORDER BY end_date DESC', [candidateId], 'experience'),
      fetchSectionSafely('SELECT * FROM candidate_projects WHERE candidate_id = $1 ORDER BY end_date DESC', [candidateId], 'projects'),
      fetchSectionSafely(`
        SELECT csm.id, s.skill_name, csm.proficiency_level
        FROM candidate_skills_map csm
        JOIN skills s ON csm.candidate_skill_id = s.id
        WHERE csm.candidate_id = $1
        ORDER BY s.skill_name
      `, [candidateId], 'skills')
    ]);

    res.json({
      success: true,
      data: {
        basicInfo,
        personalInfo,
        familyInfo,
        bankInfo,
        vehicleInfo,
        education,
        experience,
        projects,
        skills
      }
    });

  } catch (error) {
    console.error('Get complete profile error:', error);
    
    // Handle specific database timeout errors
    if (error.message.includes('timeout') || error.message.includes('connect')) {
      return res.status(503).json({
        success: false,
        message: 'Database connection timeout. Please try again in a moment.',
        error: 'DATABASE_TIMEOUT'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;