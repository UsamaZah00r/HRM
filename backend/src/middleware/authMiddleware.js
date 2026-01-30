import jwt from 'jsonwebtoken';
import pool from '../DB/db.js';

// Helper function for database queries with timeout and retry
const queryWithTimeout = async (queryText, params, timeoutMs = 5000) => {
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
      console.warn(`Auth query attempt ${attempt} failed:`, error.message);
      
      // If it's a timeout or connection error and we have retries left, wait and retry
      if (attempt < maxRetries && (
        error.message.includes('timeout') || 
        error.message.includes('connect') ||
        error.code === 'ETIMEDOUT' ||
        error.code === 'ECONNREFUSED'
      )) {
        console.log(`Retrying auth query in ${attempt * 500}ms...`);
        await new Promise(resolve => setTimeout(resolve, attempt * 500));
        continue;
      }
      
      throw error;
    } finally {
      client.release();
    }
  }
  
  throw lastError;
};

export const protect = async (req, res, next) => {
  let token;

  console.log('🔐 protect middleware called for:', req.path);

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    console.log('❌ No token provided');
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let user;
    let userType;

    /* ===================== ADMIN ===================== */
    if (decoded.userType === 'admin') {
      try {
        const result = await queryWithTimeout(
          'SELECT * FROM administrators WHERE id = $1',
          [decoded.id],
          3000
        );
        user = result.rows[0];
        userType = 'admin';
      } catch (dbError) {
        console.error('❌ Database error fetching admin:', dbError.message);
        return res.status(503).json({
          success: false,
          message: 'Database connection error. Please try again.'
        });
      }
    }

    /* ===================== CLIENT ===================== */
    else if (decoded.userType === 'client') {
      try {
        // Fetch client auth user
        const userResult = await queryWithTimeout(
          'SELECT * FROM client_users WHERE id = $1',
          [decoded.id],
          3000
        );

        user = userResult.rows[0];
        userType = 'client';

        if (!user) {
          console.log('❌ Client user not found:', decoded.id);
          return res.status(401).json({
            success: false,
            message: 'Client user not found'
          });
        }

        if (!user.email) {
          console.log('❌ Client email missing for user:', decoded.id);
          return res.status(400).json({
            success: false,
            message: 'Client email missing'
          });
        }

        // Resolve REAL client (clients.id) USING EMAIL
        const clientResult = await queryWithTimeout(
          `SELECT c.id
           FROM clients c
           JOIN clients_requests cr ON cr.id = c.request_id
           WHERE cr.company_email = $1`,
          [user.email],
          3000
        );

        if (clientResult.rowCount === 0) {
          console.log('❌ Client profile not found for email:', user.email);
          return res.status(403).json({
            success: false,
            message: 'Client profile not created or not approved yet'
          });
        }

        // Attach business client ID
        user.clientId = clientResult.rows[0].id;
      } catch (dbError) {
        console.error('❌ Database error fetching client:', dbError.message);
        return res.status(503).json({
          success: false,
          message: 'Database connection error. Please try again.'
        });
      }
    }

    /* ===================== CANDIDATE ===================== */
    else if (decoded.userType === 'candidate') {
      try {
        const result = await queryWithTimeout(
          'SELECT * FROM candidates WHERE id = $1',
          [decoded.id],
          3000
        );
        user = result.rows[0];
        userType = 'candidate';
      } catch (dbError) {
        console.error('❌ Database error fetching candidate:', dbError.message);
        return res.status(503).json({
          success: false,
          message: 'Database connection error. Please try again.'
        });
      }
    }

    /* ===================== INVALID ===================== */
    else {
      console.log('❌ Invalid userType in token:', decoded.userType);
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    if (!user) {
      console.log('❌ User no longer exists:', decoded.id);
      return res.status(401).json({
        success: false,
        message: 'User no longer exists'
      });
    }

    if (!user.is_active) {
      console.log('❌ User account is deactivated:', decoded.id);
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Remove sensitive data
    delete user.password_hash;

    req.user = user;
    req.userType = userType;

    console.log('✅ Auth success:', {
      userType,
      userId: user.id,
      clientId: user.clientId || null,
      path: req.path
    });

    next();
  } catch (err) {
    console.error('❌ JWT error:', err.message);

    if (err.name === 'TokenExpiredError') {
      console.log('❌ Token expired at:', err.expiredAt);
      return res.status(401).json({
        success: false,
        message: 'Token has expired'
      });
    }
    
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

/* ===================== ROLE GUARD ===================== */
export const authorize = (...roles) => {
  return (req, res, next) => {
    console.log('🔐 authorize middleware:', {
      userType: req.userType,
      allowedRoles: roles,
      path: req.path
    });

    if (!roles.includes(req.userType)) {
      console.log('❌ Access denied:', req.userType, 'not in', roles);
      return res.status(403).json({
        success: false,
        message: `User type ${req.userType} is not authorized`
      });
    }

    next();
  };
};