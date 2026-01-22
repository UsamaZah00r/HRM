
import jwt from 'jsonwebtoken';
import pool from '../DB/db.js';

export const protect = async (req, res, next) => {
  let token;

  console.log('🔐 protect middleware called');
  console.log('🔐 Authorization header:', req.headers.authorization);

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
    console.log('🔐 Token extracted:', token ? 'Yes' : 'No');
  }

  if (!token) {
    console.log('❌ No token provided');
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    console.log('🔐 Verifying JWT token...');
    console.log('🔐 JWT_SECRET exists:', !!process.env.JWT_SECRET);
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Token decoded:', decoded);
    
    // Determine user type and fetch from appropriate table
    let user;
    let userType;

    if (decoded.userType === 'admin') {
      console.log('🔍 Looking for admin with ID:', decoded.id);
      const result = await pool.query(
        'SELECT * FROM administrators WHERE id = $1',
        [decoded.id]
      );
      user = result.rows[0];
      userType = 'admin';
      console.log('🔍 Admin found:', !!user);
    } else if (decoded.userType === 'client') {
      console.log('🔍 Looking for client user with ID:', decoded.id);
      const result = await pool.query(
        'SELECT * FROM client_users WHERE id = $1',
        [decoded.id]
      );
      user = result.rows[0];
      userType = 'client';
      console.log('🔍 Client user found:', !!user);
    } else if (decoded.userType === 'candidate') {
      console.log('🔍 Looking for candidate with ID:', decoded.id);
      const result = await pool.query(
        'SELECT * FROM candidates WHERE id = $1',
        [decoded.id]
      );
      user = result.rows[0];
      userType = 'candidate';
      console.log('🔍 Candidate found:', !!user);
    } else {
      console.log('❌ Invalid userType in token:', decoded.userType);
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    if (!user) {
      console.log('❌ User not found in database');
      return res.status(401).json({
        success: false,
        message: 'User no longer exists'
      });
    }

    // Check if user is active
    if (!user.is_active) {
      console.log('❌ User is not active');
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Remove password from user object
    delete user.password_hash;
    
    req.user = user;
    req.userType = userType;
    console.log('✅ Authentication successful, userType:', userType);
    next();
  } catch (err) {
    console.error('❌ JWT verification error:', err.message);
    console.error('❌ Error name:', err.name);
    
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired'
      });
    } else if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    console.log('🔐 authorize middleware, userType:', req.userType, 'required roles:', roles);
    if (!roles.includes(req.userType)) {
      return res.status(403).json({
        success: false,
        message: `User type ${req.userType} is not authorized to access this route`
      });
    }
    next();
  };
};
