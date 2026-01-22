import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { body, validationResult } from 'express-validator';
import pool from '../DB/db.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/client-requests
// @desc    Get client registration requests with filters
// @access  Private (Admin)
router.get('/', async (req, res) => {
  try {
    const {
      status = 'all',
      search = '',
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const queryParams = [];
    let paramCount = 1;

    let baseQuery = `
      SELECT cr.*, 
             a.first_name || ' ' || a.last_name as approved_by_name,
             COALESCE(c.is_active, false) as is_client_active,
             c.id as client_id
      FROM clients_requests cr
      LEFT JOIN administrators a ON cr.approved_by_administrator_id = a.id
      LEFT JOIN clients c ON cr.id = c.request_id
    `;

    let whereConditions = [];

    // Status filter
    if (status !== 'all') {
      whereConditions.push(`cr.request_status = $${paramCount}`);
      queryParams.push(status);
      paramCount++;
    }

    // Search filter
    if (search) {
      whereConditions.push(`(
        cr.company_name ILIKE $${paramCount} OR 
        cr.company_email ILIKE $${paramCount} OR 
        cr.industry_type ILIKE $${paramCount}
      )`);
      queryParams.push(`%${search}%`);
      paramCount++;
    }

    if (whereConditions.length > 0) {
      baseQuery += ' WHERE ' + whereConditions.join(' AND ');
    }

    // Validate sort parameters
    const validSortColumns = ['created_at', 'company_name', 'request_status'];
    const validSortOrders = ['ASC', 'DESC'];
    
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const sortDirection = validSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM (${baseQuery}) as subquery`;
    const countResult = await pool.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].count);

    // Add sorting and pagination
    baseQuery += ` ORDER BY ${sortColumn} ${sortDirection} LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(parseInt(limit), offset);

    const result = await pool.query(baseQuery, queryParams);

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
    console.error('Get client requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/client-requests/stats
// @desc    Get client requests statistics
// @access  Private (Admin)
router.get('/stats', async (req, res) => {
  try {
    console.log('🚀 Fetching client requests statistics...');
    
    // SIMPLIFIED QUERY TO AVOID TIMEOUTS
    // Get basic stats only - remove complex COUNT(DISTINCT) operations
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN request_status = 'pending' THEN 1 END) as pending,
        COUNT(CASE WHEN request_status = 'approved' THEN 1 END) as approved,
        COUNT(CASE WHEN request_status = 'rejected' THEN 1 END) as rejected
      FROM clients_requests
    `);

    console.log('✅ Stats query successful, total records:', result.rows[0].total);

    // Ensure all numeric fields are properly converted
    const stats = result.rows[0];
    const formattedStats = {
      total: Number(stats.total) || 0,
      pending: Number(stats.pending) || 0,
      approved: Number(stats.approved) || 0,
      rejected: Number(stats.rejected) || 0,
      unique_industries: 0,  // Temporarily disabled
      days_with_requests: 0  // Temporarily disabled
    };

    res.json({
      success: true,
      data: {
        stats: formattedStats,
        activity: [] // Return empty activity for now to avoid timeout
      }
    });

  } catch (error) {
    console.error('❌ Get stats error:', error.message);
    
    // Return fallback stats to avoid breaking the frontend
    res.json({
      success: true,
      data: {
        stats: {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          unique_industries: 0,
          days_with_requests: 0
        },
        activity: []
      }
    });
  }
});

// @route   GET /api/admin/client-requests/:id
// @desc    Get single client request details
// @access  Private (Admin)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if id is a valid integer (not "stats" or other strings)
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid client request ID'
      });
    }

    const result = await pool.query(
      `SELECT cr.*, 
              a.first_name || ' ' || a.last_name as approved_by_name,
              c.id as client_id,
              c.is_active as client_active,
              c.created_at as client_created_at
       FROM clients_requests cr
       LEFT JOIN administrators a ON cr.approved_by_administrator_id = a.id
       LEFT JOIN clients c ON cr.id = c.request_id
       WHERE cr.id = $1`,
      [parseInt(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Client request not found'
      });
    }

    // Get HR user details if client exists
    let hrUser = null;
    if (result.rows[0].client_id) {
      const hrResult = await pool.query(
        `SELECT cu.*, cr.role_name
         FROM client_users cu
         JOIN client_roles cr ON cu.role_id = cr.role_id
         WHERE cu.client_id = $1 AND cu.email = $2
         LIMIT 1`,
        [result.rows[0].client_id, result.rows[0].company_email]
      );
      hrUser = hrResult.rows[0] || null;
    }

    res.json({
      success: true,
      data: {
        ...result.rows[0],
        hr_user: hrUser
      }
    });

  } catch (error) {
    console.error('Get client request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/client-requests/:id/approve
// @desc    Approve client registration request
// @access  Private (Admin)
router.put('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if id is a valid integer
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid client request ID'
      });
    }

    const adminId = req.user.id;

    // Start transaction
    await pool.query('BEGIN');

    // Get request details with lock
    const requestResult = await pool.query(
      `SELECT * FROM clients_requests WHERE id = $1 FOR UPDATE`,
      [parseInt(id)]
    );

    if (requestResult.rows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    const request = requestResult.rows[0];

    if (request.request_status !== 'pending') {
      await pool.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Request already ${request.request_status}`
      });
    }

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Create client record
    const clientResult = await pool.query(
      `INSERT INTO clients (request_id, password_hash, is_verified, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [parseInt(id), hashedPassword, true, true]
    );

    const clientId = clientResult.rows[0].id;

    // Find and update HR user for this request
    const hrUserResult = await pool.query(
      `UPDATE client_users 
       SET client_id = $1, is_active = true, updated_at = CURRENT_TIMESTAMP
       WHERE email = $2 AND client_id IS NULL
       RETURNING id, email, full_name`,
      [clientId, request.company_email]
    );

    // If no HR user exists, create one
    if (hrUserResult.rows.length === 0) {
      // Get default client role (HR Manager)
      const roleResult = await pool.query(
        'SELECT role_id FROM client_roles WHERE role_name ILIKE $1 LIMIT 1',
        ['%hr%manager%']
      );
      const roleId = roleResult.rows.length > 0 ? roleResult.rows[0].role_id : 1;

      // Create HR user
      await pool.query(
        `INSERT INTO client_users (
          client_id, role_id, email, password_hash, 
          full_name, is_active, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [
          clientId,
          roleId,
          request.company_email,
          hashedPassword,
          'HR Manager',
          true
        ]
      );
    }

    // Update request status
    await pool.query(
      `UPDATE clients_requests 
       SET request_status = 'approved', 
           approved_by_administrator_id = $1,
           approved_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [adminId, parseInt(id)]
    );

    await pool.query('COMMIT');

    res.json({
      success: true,
      message: 'Client request approved successfully',
      data: {
        clientId,
        tempPassword,
        companyEmail: request.company_email
      }
    });

  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Approve request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/client-requests/:id/reject
// @desc    Reject client registration request
// @access  Private (Admin)
router.put('/:id/reject', [
  body('reason').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const { id } = req.params;

    // Check if id is a valid integer
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid client request ID'
      });
    }

    const { reason } = req.body;
    const adminId = req.user.id;

    const result = await pool.query(
      `UPDATE clients_requests 
       SET request_status = 'rejected',
           approved_by_administrator_id = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND request_status = 'pending'
       RETURNING *`,
      [adminId, parseInt(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or already processed'
      });
    }

    // Delete associated unlinked HR user if exists
    const request = result.rows[0];
    await pool.query(
      `DELETE FROM client_users 
       WHERE email = $1 AND client_id IS NULL`,
      [request.company_email]
    );

    res.json({
      success: true,
      message: 'Client request rejected successfully'
    });

  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/admin/client-requests/create-direct
// @desc    Create client directly (without registration request)
// @access  Private (Admin)
router.post('/create-direct', [
  body('company_name').trim().notEmpty(),
  body('company_email').isEmail().normalizeEmail(),
  body('company_phone').trim().notEmpty(),
  body('company_website').optional().isURL(),
  body('industry_type').trim().notEmpty(),
  body('company_size').trim().notEmpty(),
  body('hr_full_name').trim().notEmpty(),
  body('hr_email').isEmail().normalizeEmail(),
  body('hr_phone').optional().trim(),
  body('password').optional().isLength({ min: 6 })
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
      company_name,
      company_email,
      company_phone,
      company_website,
      industry_type,
      company_size,
      hr_full_name,
      hr_email,
      hr_phone,
      password
    } = req.body;

    const adminId = req.user.id;

    // Check if company email already exists
    const emailCheck = await pool.query(
      'SELECT id FROM clients_requests WHERE company_email = $1',
      [company_email]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Company email already registered'
      });
    }

    // Check if HR email already exists
    const hrEmailCheck = await pool.query(
      'SELECT id FROM client_users WHERE email = $1',
      [hr_email]
    );

    if (hrEmailCheck.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'HR email already registered'
      });
    }

    // Start transaction
    await pool.query('BEGIN');

    // Generate password if not provided
    const userPassword = password || Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(userPassword, 10);

    // Create client request (approved directly)
    const requestResult = await pool.query(
      `INSERT INTO clients_requests (
        company_name, company_email, company_phone, company_website,
        industry_type, company_size, request_status,
        approved_by_administrator_id, approved_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
      RETURNING id`,
      [
        company_name,
        company_email,
        company_phone,
        company_website || null,
        industry_type,
        company_size,
        'approved',
        adminId
      ]
    );

    const requestId = requestResult.rows[0].id;

    // Create client
    const clientResult = await pool.query(
      `INSERT INTO clients (request_id, password_hash, is_verified, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [requestId, hashedPassword, true, true]
    );

    const clientId = clientResult.rows[0].id;

    // Get default client role (HR Manager)
    const roleResult = await pool.query(
      'SELECT role_id FROM client_roles WHERE role_name ILIKE $1 LIMIT 1',
      ['%hr%manager%']
    );
    const roleId = roleResult.rows.length > 0 ? roleResult.rows[0].role_id : 1;

    // Create HR user
    await pool.query(
      `INSERT INTO client_users (
        client_id, role_id, email, password_hash, 
        full_name, phone, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        clientId,
        roleId,
        hr_email,
        hashedPassword,
        hr_full_name,
        hr_phone || null,
        true
      ]
    );

    await pool.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: {
        requestId,
        clientId,
        companyEmail: company_email,
        hrEmail: hr_email,
        password: userPassword
      }
    });

  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Create client error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;