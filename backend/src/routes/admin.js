
import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { body, validationResult } from 'express-validator';
import pool from '../DB/db.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats
// @access  Private (Admin)
router.get('/dashboard', async (req, res) => {
  try {
    // Get counts for dashboard
    const statsResult = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM administrators WHERE is_active = true) as total_admins,
        (SELECT COUNT(*) FROM clients WHERE is_active = true) as total_clients,
        (SELECT COUNT(*) FROM candidates WHERE is_active = true) as total_candidates,
        (SELECT COUNT(*) FROM jobs WHERE job_status = 'active') as active_jobs,
        (SELECT COUNT(*) FROM clients_requests WHERE request_status = 'pending') as pending_requests,
        (SELECT COUNT(*) FROM job_applications WHERE DATE(created_at) = CURRENT_DATE) as todays_applications
    `);

    // Get recent client requests
    const recentRequestsResult = await pool.query(`
      SELECT cr.*, a.first_name || ' ' || a.last_name as approved_by_name
      FROM clients_requests cr
      LEFT JOIN administrators a ON cr.approved_by_administrator_id = a.id
      ORDER BY cr.created_at DESC
      LIMIT 5
    `);

    // Get recent activities
    const recentActivitiesResult = await pool.query(`
      (SELECT 'client_registered' as type, company_name as title, created_at 
       FROM clients_requests 
       WHERE request_status = 'approved' 
       ORDER BY created_at DESC LIMIT 3)
      UNION ALL
      (SELECT 'job_posted' as type, job_title as title, created_at 
       FROM jobs 
       ORDER BY created_at DESC LIMIT 3)
      UNION ALL
      (SELECT 'application_received' as type, 
              CONCAT('Application for job #', job_id) as title, 
              created_at 
       FROM job_applications 
       ORDER BY created_at DESC LIMIT 3)
      ORDER BY created_at DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      data: {
        stats: statsResult.rows[0],
        recentRequests: recentRequestsResult.rows,
        recentActivities: recentActivitiesResult.rows
      }
    });

  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/clients
// @desc    Get all clients with filtering
// @access  Private (Admin)
router.get('/clients', async (req, res) => {
  try {
    const {
      status = 'all',
      verified,
      page = 1,
      limit = 10,
      search = ''
    } = req.query;

    const offset = (page - 1) * limit;
    const queryParams = [];
    let paramCount = 1;

    let baseQuery = `
      SELECT c.*, cr.company_name, cr.company_email, cr.company_phone, 
             cr.industry_type, cr.company_size, cr.request_status,
             (SELECT COUNT(*) FROM jobs WHERE client_id = c.id) as total_jobs,
             (SELECT COUNT(*) FROM jobs WHERE client_id = c.id AND job_status = 'active') as active_jobs,
             (SELECT COUNT(*) FROM client_users WHERE client_id = c.id AND is_active = true) as team_members
      FROM clients c
      JOIN clients_requests cr ON c.request_id = cr.id
    `;

    let whereConditions = [];

    // Status filter
    if (status === 'active') {
      whereConditions.push(`c.is_active = true`);
    } else if (status === 'inactive') {
      whereConditions.push(`c.is_active = false`);
    }

    // Verification filter
    if (verified === 'true') {
      whereConditions.push(`c.is_verified = true`);
    } else if (verified === 'false') {
      whereConditions.push(`c.is_verified = false`);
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

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM (${baseQuery}) as subquery`;
    const countResult = await pool.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].count);

    // Add pagination
    baseQuery += ` ORDER BY c.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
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
    console.error('Get clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/clients/:id
// @desc    Get single client details
// @access  Private (Admin)
router.get('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT c.*, cr.*, 
              a.first_name || ' ' || a.last_name as approved_by_name,
              (SELECT COUNT(*) FROM jobs WHERE client_id = c.id) as total_jobs,
              (SELECT COUNT(*) FROM jobs WHERE client_id = c.id AND job_status = 'active') as active_jobs
       FROM clients c
       JOIN clients_requests cr ON c.request_id = cr.id
       LEFT JOIN administrators a ON cr.approved_by_administrator_id = a.id
       WHERE c.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Get client users
    const usersResult = await pool.query(
      `SELECT cu.*, cr.role_name
       FROM client_users cu
       JOIN client_roles cr ON cu.role_id = cr.role_id
       WHERE cu.client_id = $1
       ORDER BY cu.created_at DESC`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...result.rows[0],
        users: usersResult.rows
      }
    });

  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/clients/:id/status
// @desc    Update client status
// @access  Private (Admin)
router.put('/clients/:id/status', [
  body('is_active').optional().isBoolean(),
  body('is_verified').optional().isBoolean()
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
    const { is_active, is_verified } = req.body;

    // Build update query
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (is_active !== undefined) {
      updateFields.push(`is_active = $${paramCount}`);
      updateValues.push(is_active);
      paramCount++;
    }

    if (is_verified !== undefined) {
      updateFields.push(`is_verified = $${paramCount}`);
      updateValues.push(is_verified);
      paramCount++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateValues.push(id);
    
    const query = `
      UPDATE clients 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, updateValues);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // If client is activated and verified, activate all their users
    if (is_active === true && is_verified === true) {
      await pool.query(
        `UPDATE client_users 
         SET is_active = true, updated_at = CURRENT_TIMESTAMP 
         WHERE client_id = $1`,
        [id]
      );
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Client status updated successfully'
    });

  } catch (error) {
    console.error('Update client status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/admin/clients/:id
// @desc    Delete client (soft delete)
// @access  Private (Admin)
router.delete('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if client has active jobs
    const activeJobsResult = await pool.query(
      `SELECT COUNT(*) FROM jobs 
       WHERE client_id = $1 AND job_status = 'active'`,
      [id]
    );

    const activeJobsCount = parseInt(activeJobsResult.rows[0].count);

    if (activeJobsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete client with ${activeJobsCount} active job(s). Please close active jobs first.`
      });
    }

    // Soft delete client
    const result = await pool.query(
      `UPDATE clients 
       SET is_active = false, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Deactivate all client users
    await pool.query(
      `UPDATE client_users 
       SET is_active = false, updated_at = CURRENT_TIMESTAMP 
       WHERE client_id = $1`,
      [id]
    );

    res.json({
      success: true,
      message: 'Client deactivated successfully'
    });

  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;
