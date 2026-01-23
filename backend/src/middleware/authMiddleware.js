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
    console.log('🔐 Token extracted:', !!token);
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Token decoded:', decoded);

    let user;
    let userType;

    /* ===================== ADMIN ===================== */
    if (decoded.userType === 'admin') {
      const result = await pool.query(
        'SELECT * FROM administrators WHERE id = $1',
        [decoded.id]
      );

      user = result.rows[0];
      userType = 'admin';
    }

    /* ===================== CLIENT ===================== */
    else if (decoded.userType === 'client') {
      // 1️⃣ Fetch client auth user
      const userResult = await pool.query(
        'SELECT * FROM client_users WHERE id = $1',
        [decoded.id]
      );

      user = userResult.rows[0];
      userType = 'client';

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Client user not found'
        });
      }

      if (!user.email) {
        return res.status(400).json({
          success: false,
          message: 'Client email missing'
        });
      }

      // 2️⃣ Resolve REAL client (clients.id) USING EMAIL
      const clientResult = await pool.query(
        `
        SELECT c.id
        FROM clients c
        JOIN clients_requests cr ON cr.id = c.request_id
        WHERE cr.company_email = $1
        `,
        [user.email]
      );

      if (clientResult.rowCount === 0) {
        return res.status(403).json({
          success: false,
          message: 'Client profile not created or not approved yet'
        });
      }

      // 3️⃣ Attach business client ID
      user.clientId = clientResult.rows[0].id;
    }

    /* ===================== CANDIDATE ===================== */
    else if (decoded.userType === 'candidate') {
      const result = await pool.query(
        'SELECT * FROM candidates WHERE id = $1',
        [decoded.id]
      );

      user = result.rows[0];
      userType = 'candidate';
    }

    /* ===================== INVALID ===================== */
    else {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists'
      });
    }

    if (!user.is_active) {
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
      clientId: user.clientId || null
    });

    next();
  } catch (err) {
    console.error('❌ JWT error:', err.message);

    return res.status(401).json({
      success: false,
      message:
        err.name === 'TokenExpiredError'
          ? 'Token has expired'
          : 'Invalid token'
    });
  }
};

/* ===================== ROLE GUARD ===================== */
export const authorize = (...roles) => {
  return (req, res, next) => {
    console.log(
      '🔐 authorize middleware:',
      'userType =',
      req.userType,
      'allowed =',
      roles
    );

    if (!roles.includes(req.userType)) {
      return res.status(403).json({
        success: false,
        message: `User type ${req.userType} is not authorized`
      });
    }

    next();
  };
};
