import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import pool from '../DB/db.js';
import { protect } from '../middleware/authMiddleware.js'; // IMPORT THE MIDDLEWARE

const router = express.Router();

// Helper function to generate JWT
const generateToken = (id, userType) => {
  return jwt.sign(
    { id, userType },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  body('userType').isIn(['admin', 'client', 'candidate']).withMessage('Valid user type is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  const { email, password, userType } = req.body;

  try {
    let user;
    let tableName;
    
    switch(userType) {
      case 'admin':
        tableName = 'administrators';
        break;
      case 'client':
        tableName = 'client_users';
        break;
      case 'candidate':
        tableName = 'candidates';
        break;
      default:
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid user type' 
        });
    }

    // Get user from appropriate table
    const result = await pool.query(
      `SELECT * FROM ${tableName} WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    user = result.rows[0];

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.'
      });
    }

    // For clients, check if parent client is active and verified
    if (userType === 'client') {
      const clientResult = await pool.query(
        `SELECT c.is_active, c.is_verified 
         FROM clients c 
         JOIN client_users cu ON c.id = cu.client_id 
         WHERE cu.id = $1`,
        [user.id]
      );

      if (clientResult.rows.length === 0 || 
          !clientResult.rows[0].is_active || 
          !clientResult.rows[0].is_verified) {
        return res.status(401).json({
          success: false,
          message: 'Company account is not active or verified'
        });
      }
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user.id, userType);

    // Remove password from response
    delete user.password_hash;

    // Update last login time based on user type
    if (userType === 'admin') {
      await pool.query(
        `UPDATE administrators SET last_time = CURRENT_TIMESTAMP WHERE id = $1`,
        [user.id]
      );
    } else if (userType === 'client') {
      await pool.query(
        `UPDATE client_users SET last_login = CURRENT_TIMESTAMP WHERE id = $1`,
        [user.id]
      );
    } else if (userType === 'candidate') {
      await pool.query(
        `UPDATE candidates SET last_login = CURRENT_TIMESTAMP WHERE id = $1`,
        [user.id]
      );
    }

    res.json({
      success: true,
      token,
      user: {
        ...user,
        role: userType.toUpperCase(),
        userType
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/auth/register/candidate
// @desc    Register candidate
// @access  Public
router.post('/register/candidate', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').notEmpty().trim().withMessage('First name is required'),
  body('lastName').notEmpty().trim().withMessage('Last name is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  const { email, password, firstName, lastName, phone } = req.body;

  try {
    // Check if email already exists
    const emailCheck = await pool.query(
      'SELECT id FROM candidates WHERE email = $1',
      [email]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create candidate
    const result = await pool.query(
      `INSERT INTO candidates (
        email, password_hash, first_name, last_name, phone,
        is_active, is_verified, status, last_login
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP) 
      RETURNING id, email, first_name, last_name, phone, is_active, is_verified, status, created_at`,
      [email, hashedPassword, firstName, lastName, phone || null, true, false, 'pending']
    );

    const candidate = result.rows[0];

    // Set application status
    await pool.query(
      'INSERT INTO candidate_aplication_status (candidate_id, status) VALUES ($1, $2)',
      [candidate.id, 'pending']
    );

    // Generate token
    const token = generateToken(candidate.id, 'candidate');

    res.status(201).json({
      success: true,
      token,
      user: {
        ...candidate,
        role: 'CANDIDATE',
        userType: 'candidate'
      },
      message: 'Registration successful'
    });

  } catch (error) {
    console.error('Candidate registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

// @route   POST /api/auth/register/company
// @desc    Register company (client request)
// @access  Public
router.post('/register/company', [
  // Add debugging middleware
  (req, res, next) => {
    console.log('🔍 REGISTER/COMPANY - Request body:', JSON.stringify(req.body, null, 2));
    console.log('🔍 REGISTER/COMPANY - Content-Type:', req.headers['content-type']);
    next();
  },
  
  // FIXED: Match the EXACT field names your frontend is sending (camelCase)
  body('companyName').notEmpty().trim().withMessage('Company name is required'),
  body('companyEmail').isEmail().normalizeEmail().withMessage('Valid company email is required'),
  body('companyPhone').notEmpty().trim().withMessage('Company phone is required'),
  body('companyWebsite').optional({ checkFalsy: true }).isURL(),
  body('industryType').notEmpty().trim().withMessage('Industry type is required'),
  body('companySize').notEmpty().trim().withMessage('Company size is required'),
  body('hrEmail').isEmail().normalizeEmail().withMessage('Valid HR email is required'),
  body('hrPassword').isLength({ min: 6 }).withMessage('HR password must be at least 6 characters'),
  body('hrFullName').notEmpty().trim().withMessage('HR full name is required'),
  body('hrPhone').optional({ checkFalsy: true }).trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('❌ Validation errors:', errors.array());
    return res.status(400).json({ 
      success: false, 
      errors: errors.array(),
      message: 'Please fix the validation errors'
    });
  }

  console.log('✅ All fields validated successfully');

  // FIXED: Use camelCase variable names that match the request body
  const {
    companyName,
    companyEmail,
    companyPhone,
    companyWebsite,
    industryType,
    companySize,
    hrEmail,
    hrPassword,
    hrFullName,
    hrPhone
  } = req.body;

  console.log('📊 Validated data:', {
    companyName,
    companyEmail,
    companyPhone,
    companyWebsite: companyWebsite || '(not provided)',
    industryType,
    companySize,
    hrEmail,
    hrPasswordLength: hrPassword?.length,
    hrFullName,
    hrPhone: hrPhone || '(not provided)'
  });

  try {
    // Check if company email already exists in requests
    const requestCheck = await pool.query(
      'SELECT id FROM clients_requests WHERE company_email = $1 AND request_status != $2',
      [companyEmail, 'rejected']
    );

    if (requestCheck.rows.length > 0) {
      console.log('❌ Company email already registered:', companyEmail);
      return res.status(400).json({
        success: false,
        message: 'A registration request with this email already exists'
      });
    }

    // Check if HR email already exists
    const hrEmailCheck = await pool.query(
      'SELECT id FROM client_users WHERE email = $1',
      [hrEmail]
    );

    if (hrEmailCheck.rows.length > 0) {
      console.log('❌ HR email already registered:', hrEmail);
      return res.status(400).json({
        success: false,
        message: 'HR email already registered'
      });
    }

    // Create client request - NOTE: database uses snake_case columns
    console.log('📝 Creating client request in database...');
    const requestResult = await pool.query(
      `INSERT INTO clients_requests (
        company_email, company_phone, company_name, company_website,
        industry_type, company_size, request_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        companyEmail,      // company_email (database)
        companyPhone,      // company_phone (database)
        companyName,       // company_name (database)
        companyWebsite || null, // company_website (database)
        industryType,      // industry_type (database)
        companySize,       // company_size (database)
        'pending'          // request_status
      ]
    );

    const requestId = requestResult.rows[0].id;
    console.log('✅ Client request created with ID:', requestId);

    // Hash HR password
    const hashedPassword = await bcrypt.hash(hrPassword, 10);

    // Get default client role (assuming role_id 1 is HR Manager)
    const roleResult = await pool.query(
      'SELECT role_id FROM client_roles WHERE role_name ILIKE $1 LIMIT 1',
      ['%hr%manager%']
    );

    const roleId = roleResult.rows.length > 0 ? roleResult.rows[0].role_id : 1;
    console.log('👤 Using role ID:', roleId);

    // Create client user (will be activated when request is approved)
    console.log('📝 Creating HR user in database...');
    await pool.query(
      `INSERT INTO client_users (
        email, password_hash, full_name, phone, role_id, is_active, last_login
      ) VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)`,
      [
        hrEmail,
        hashedPassword,
        hrFullName,
        hrPhone || null,
        roleId,
        false,  // Not active until approved
      ]
    );

    console.log('✅ HR user created successfully');

    res.status(201).json({
      success: true,
      message: 'Registration request submitted successfully. Please wait for admin approval.',
      requiresApproval: true,
      requestId: requestId
    });

  } catch (error) {
    console.error('❌ Company registration error:', error);
    console.error('❌ Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
// FIXED: Added protect middleware here
router.get('/me', protect, async (req, res) => {
  try {
    // req.user and req.userType should be set by middleware
    
    if (!req.user || !req.userType) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    res.json({
      success: true,
      user: {
        ...req.user,
        role: req.userType.toUpperCase(),
        userType: req.userType
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/auth/refresh-token
// @desc    Refresh JWT token
// @access  Private
router.post('/refresh-token', protect, async (req, res) => {
  try {
    const user = req.user;
    const userType = req.userType;
    
    // Generate new token
    const token = generateToken(user.id, userType);
    
    res.json({
      success: true,
      token,
      user: {
        ...user,
        role: userType.toUpperCase(),
        userType
      }
    });
    
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;