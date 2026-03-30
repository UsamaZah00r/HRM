import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import pool from '../DB/db.js';
import { protect } from '../middleware/authMiddleware.js';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const router = express.Router();

// ============================================
// EMAIL CONFIGURATION - WORKING VERSION
// ============================================

// Create email transporter with correct Gmail settings
const createTransporter = () => {
  // Check if email credentials are provided
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    console.log('⚠️ Email credentials not configured. Using development mode (console logging only).');
    return null;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // false for port 587, true for port 465
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
    });

    console.log('📧 Email transporter created for:', process.env.EMAIL_USER);
    return transporter;
  } catch (error) {
    console.error('❌ Failed to create email transporter:', error.message);
    return null;
  }
};

let transporter = createTransporter();

// Test email configuration on startup (only if transporter exists)
if (transporter) {
  // Verify connection configuration
  transporter.verify((error, success) => {
    if (error) {
      console.error('❌ Email configuration error:', error.message);
      console.log('⚠️ Email notifications will not work. Please check your SMTP settings.');
      console.log('💡 Make sure to use an App Password if 2FA is enabled on your Gmail account.');
    } else {
      console.log('✅ Email transporter configured successfully!');
      console.log(`📧 Ready to send emails from: ${process.env.EMAIL_USER}`);
    }
  });
}

// Helper function to generate JWT
const generateToken = (id, userType) => {
  return jwt.sign(
    { id, userType },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// Helper function to generate reset token
const generateResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Helper function to send reset email with proper error handling
const sendResetEmail = async (email, resetToken, userType) => {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}&type=${userType}`;
  
  // If no transporter configured, log the link for development
  if (!transporter) {
    console.log('\n' + '='.repeat(70));
    console.log('🔐 PASSWORD RESET LINK (Development Mode - No Email Configured)');
    console.log('='.repeat(70));
    console.log(`📧 To: ${email}`);
    console.log(`🔗 Reset Link: ${resetUrl}`);
    console.log(`⏰ Expires in: 1 hour`);
    console.log('='.repeat(70) + '\n');
    
    return {
      success: true,
      previewUrl: resetUrl,
      developmentMode: true
    };
  }

  const mailOptions = {
    from: `"HRM System" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Password Reset Request - HRM System',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">HRM System</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">Password Reset Request</p>
          </div>
          
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hello,</p>
            
            <p style="font-size: 16px; margin-bottom: 20px;">
              We received a request to reset the password for your account associated with 
              <strong style="color: #4f46e5;">${email}</strong>.
            </p>
            
            <p style="font-size: 16px; margin-bottom: 30px;">
              Click the button below to create a new password:
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="display: inline-block; padding: 14px 35px; background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                Reset Password
              </a>
            </div>
            
            <p style="font-size: 14px; color: #666; margin-bottom: 10px;">
              <strong>🔗 Or copy this link:</strong><br>
              <span style="word-break: break-all; color: #4f46e5;">${resetUrl}</span>
            </p>
            
            <div style="background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #f59e0b;">
              <p style="margin: 0; font-size: 14px; color: #92400e;">
                <strong>⚠️ Important:</strong> This link will expire in <strong>1 hour</strong>.
              </p>
            </div>
            
            <p style="font-size: 14px; color: #666; margin-top: 20px;">
              If you didn't request this password reset, please ignore this email or 
              <a href="#" style="color: #4f46e5;">contact support</a> if you have concerns.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              This is an automated message, please do not reply.<br>
              &copy; ${new Date().getFullYear()} HRM System. All rights reserved.
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Password Reset Request - HRM System
      
      Hello,
      
      We received a request to reset the password for your account associated with ${email}.
      
      Click the link below to create a new password:
      ${resetUrl}
      
      This link will expire in 1 hour.
      
      If you didn't request this, please ignore this email.
      
      ---
      This is an automated message, please do not reply.
      © ${new Date().getFullYear()} HRM System. All rights reserved.
    `,
  };
  
  try {
    console.log(`📧 Sending password reset email to: ${email}`);
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully! Message ID: ${info.messageId}`);
    console.log(`📨 Preview URL: ${nodemailer.getTestMessageUrl(info) || 'No preview available'}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`❌ Failed to send email to ${email}:`, error.message);
    
    // Log the reset link as fallback
    console.log('\n' + '='.repeat(70));
    console.log('🔐 PASSWORD RESET LINK (Email Failed - Fallback)');
    console.log('='.repeat(70));
    console.log(`📧 To: ${email}`);
    console.log(`🔗 Reset Link: ${resetUrl}`);
    console.log(`⚠️ Error: ${error.message}`);
    console.log('='.repeat(70) + '\n');
    
    throw error;
  }
};

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('userType').isIn(['candidate', 'client', 'admin']).withMessage('Valid user type is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  const { email, userType } = req.body;

  try {
    let tableName;
    let userId;
    let userEmail;

    // Determine which table to query
    switch(userType) {
      case 'candidate':
        tableName = 'candidates';
        break;
      case 'client':
        tableName = 'client_users';
        break;
      case 'admin':
        tableName = 'administrators';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid user type'
        });
    }

    // Check if user exists
    const userResult = await pool.query(
      `SELECT id, email FROM ${tableName} WHERE email = $1 AND is_active = true`,
      [email]
    );

    if (userResult.rows.length === 0) {
      // Don't reveal that email doesn't exist for security
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a password reset link will be sent.'
      });
    }

    userId = userResult.rows[0].id;
    userEmail = userResult.rows[0].email;

    // Generate reset token
    const resetToken = generateResetToken();
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour from now

    // Create password_resets table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS password_resets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        user_type VARCHAR(50) NOT NULL,
        reset_token VARCHAR(255) NOT NULL,
        reset_expires TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Delete any existing reset tokens for this user
    await pool.query(
      `DELETE FROM password_resets WHERE user_id = $1 AND user_type = $2`,
      [userId, userType]
    );

    // Insert new reset token
    await pool.query(
      `INSERT INTO password_resets (user_id, user_type, reset_token, reset_expires)
       VALUES ($1, $2, $3, $4)`,
      [userId, userType, resetToken, resetExpires]
    );

    let emailResult = null;
    let emailSent = false;

    // Send reset email
    try {
      emailResult = await sendResetEmail(userEmail, resetToken, userType);
      emailSent = true;
      console.log(`✅ Password reset email sent to ${userEmail}`);
    } catch (emailError) {
      console.error('Email sending failed:', emailError.message);
      // Don't throw, just continue - user will get link in console
    }

    // Prepare response
    const responseData = {
      success: true,
      message: emailSent 
        ? 'Password reset link has been sent to your email address. Please check your inbox (and spam folder).'
        : 'Password reset link generated. Please check the server console for the link (development mode).'
    };

    // Include preview URL in development mode for easier testing
    if (process.env.NODE_ENV === 'development' && emailResult?.previewUrl) {
      responseData.previewUrl = emailResult.previewUrl;
    }

    res.status(200).json(responseData);

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset password using token
// @access  Public
router.post('/reset-password', [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('userType').isIn(['candidate', 'client', 'admin']).withMessage('Valid user type is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  const { token, newPassword, userType } = req.body;

  try {
    let tableName;

    // Determine which table to update
    switch(userType) {
      case 'candidate':
        tableName = 'candidates';
        break;
      case 'client':
        tableName = 'client_users';
        break;
      case 'admin':
        tableName = 'administrators';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid user type'
        });
    }

    // Find user with valid reset token
    const resetResult = await pool.query(`
      SELECT user_id, reset_token, reset_expires 
      FROM password_resets 
      WHERE reset_token = $1 
      AND user_type = $2 
      AND reset_expires > CURRENT_TIMESTAMP
    `, [token, userType]);

    if (resetResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    const userId = resetResult.rows[0].user_id;

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    await pool.query(
      `UPDATE ${tableName} SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [hashedPassword, userId]
    );

    // Delete used reset token
    await pool.query(
      `DELETE FROM password_resets WHERE user_id = $1 AND user_type = $2`,
      [userId, userType]
    );

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now login with your new password.'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

// @route   POST /api/auth/change-password
// @desc    Change password (authenticated users)
// @access  Private
router.post('/change-password', protect, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  const { currentPassword, newPassword } = req.body;
  const { id, userType } = req.user;

  try {
    let tableName;

    // Determine which table to query
    switch(userType) {
      case 'candidate':
        tableName = 'candidates';
        break;
      case 'client':
        tableName = 'client_users';
        break;
      case 'admin':
        tableName = 'administrators';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid user type'
        });
    }

    // Get user with current password
    const userResult = await pool.query(
      `SELECT id, password_hash FROM ${tableName} WHERE id = $1`,
      [id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query(
      `UPDATE ${tableName} SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [hashedPassword, id]
    );

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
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

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.'
      });
    }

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

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = generateToken(user.id, userType);
    delete user.password_hash;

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

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO candidates (
        email, password_hash, first_name, last_name, phone,
        is_active, is_verified, status, last_login
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP) 
      RETURNING id, email, first_name, last_name, phone, is_active, is_verified, status, created_at`,
      [email, hashedPassword, firstName, lastName, phone || null, true, false, 'pending']
    );

    const candidate = result.rows[0];

    await pool.query(
      'INSERT INTO candidate_aplication_status (candidate_id, status) VALUES ($1, $2)',
      [candidate.id, 'pending']
    );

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
// @desc    Register company
router.post('/register/company', [
  (req, res, next) => {
    console.log('🔍 REGISTER/COMPANY - Request body:', JSON.stringify(req.body, null, 2));
    next();
  },
  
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

  try {
    const requestCheck = await pool.query(
      'SELECT id FROM clients_requests WHERE company_email = $1 AND request_status != $2',
      [companyEmail, 'rejected']
    );

    if (requestCheck.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'A registration request with this email already exists'
      });
    }

    const hrEmailCheck = await pool.query(
      'SELECT id FROM client_users WHERE email = $1',
      [hrEmail]
    );

    if (hrEmailCheck.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'HR email already registered'
      });
    }

    const requestResult = await pool.query(
      `INSERT INTO clients_requests (
        company_email, company_phone, company_name, company_website,
        industry_type, company_size, request_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        companyEmail,
        companyPhone,
        companyName,
        companyWebsite || null,
        industryType,
        companySize,
        'pending'
      ]
    );

    const requestId = requestResult.rows[0].id;

    const hashedPassword = await bcrypt.hash(hrPassword, 10);

    const roleResult = await pool.query(
      'SELECT role_id FROM client_roles WHERE role_name ILIKE $1 LIMIT 1',
      ['%hr%manager%']
    );

    const roleId = roleResult.rows.length > 0 ? roleResult.rows[0].role_id : 1;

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
        false,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Registration request submitted successfully. Please wait for admin approval.',
      requiresApproval: true,
      requestId: requestId
    });

  } catch (error) {
    console.error('❌ Company registration error:', error);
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
router.get('/me', protect, async (req, res) => {
  try {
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