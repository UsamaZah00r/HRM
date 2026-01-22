import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { body, validationResult } from 'express-validator';
import pool from '../DB/db.js';

const router = express.Router();

// All routes require client authentication
router.use(protect);
router.use(authorize('client'));

// @route   GET /api/client/dashboard
// @desc    Get client dashboard data
// @access  Private (Client)
router.get('/dashboard', async (req, res) => {
  try {
    const clientId = req.user.client_id;

    // Get client info
    const clientResult = await pool.query(
      `SELECT c.*, cr.company_name, cr.company_email 
       FROM clients c 
       JOIN clients_requests cr ON c.request_id = cr.id 
       WHERE c.id = $1`,
      [clientId]
    );

    if (clientResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    const client = clientResult.rows[0];

    // Get stats
    const statsResult = await pool.query(
      `SELECT 
        COUNT(*) as total_jobs,
        SUM(CASE WHEN job_status = 'active' THEN 1 ELSE 0 END) as active_jobs,
        SUM(CASE WHEN job_status = 'closed' THEN 1 ELSE 0 END) as closed_jobs,
        (SELECT COUNT(*) FROM job_applications ja 
         JOIN jobs j ON ja.job_id = j.id 
         WHERE j.client_id = $1) as total_applications,
        (SELECT COUNT(*) FROM client_users WHERE client_id = $1 AND is_active = true) as team_members
       FROM jobs 
       WHERE client_id = $1`,
      [clientId]
    );

    // Get recent applications
    const recentAppsResult = await pool.query(
      `SELECT ja.*, j.job_title, c.first_name, c.last_name, c.email, c.phone
       FROM job_applications ja
       JOIN jobs j ON ja.job_id = j.id
       JOIN candidates c ON ja.user_id = c.id
       WHERE j.client_id = $1
       ORDER BY ja.applied_at DESC
       LIMIT 10`,
      [clientId]
    );

    // Get recent jobs
    const recentJobsResult = await pool.query(
      `SELECT * FROM jobs 
       WHERE client_id = $1 
       ORDER BY created_at DESC 
       LIMIT 5`,
      [clientId]
    );

    res.json({
      success: true,
      data: {
        client,
        stats: statsResult.rows[0],
        recentApplications: recentAppsResult.rows,
        recentJobs: recentJobsResult.rows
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

// @route   GET /api/client/profile
// @desc    Get client profile
// @access  Private (Client)
router.get('/profile', async (req, res) => {
  try {
    const clientId = req.user.client_id;

    const result = await pool.query(
      `SELECT c.*, cr.*, cu.full_name as hr_contact_name, cu.email as hr_email, cu.phone as hr_phone
       FROM clients c
       JOIN clients_requests cr ON c.request_id = cr.id
       LEFT JOIN client_users cu ON c.id = cu.client_id AND cu.role_id = 1
       WHERE c.id = $1`,
      [clientId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/client/profile
// @desc    Update client profile
// @access  Private (Client)
router.put('/profile', [
  body('companyPhone').optional().trim(),
  body('companyWebsite').optional().isURL(),
  body('industryType').optional().trim(),
  body('companySize').optional().trim(),
  body('hrFullName').optional().trim(),
  body('hrPhone').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const clientId = req.user.client_id;
    const {
      companyPhone,
      companyWebsite,
      industryType,
      companySize,
      hrFullName,
      hrPhone
    } = req.body;

    // Get client request ID
    const clientResult = await pool.query(
      'SELECT request_id FROM clients WHERE id = $1',
      [clientId]
    );

    if (clientResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    const requestId = clientResult.rows[0].request_id;

    // Update client request
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (companyPhone) {
      updateFields.push(`company_phone = $${paramCount}`);
      updateValues.push(companyPhone);
      paramCount++;
    }
    
    if (companyWebsite) {
      updateFields.push(`company_website = $${paramCount}`);
      updateValues.push(companyWebsite);
      paramCount++;
    }
    
    if (industryType) {
      updateFields.push(`industry_type = $${paramCount}`);
      updateValues.push(industryType);
      paramCount++;
    }
    
    if (companySize) {
      updateFields.push(`company_size = $${paramCount}`);
      updateValues.push(companySize);
      paramCount++;
    }

    if (updateFields.length > 0) {
      updateValues.push(requestId);
      await pool.query(
        `UPDATE clients_requests 
         SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $${paramCount}`,
        updateValues
      );
    }

    // Update HR contact info if provided
    if (hrFullName || hrPhone) {
      const hrUpdateFields = [];
      const hrUpdateValues = [];
      let hrParamCount = 1;

      if (hrFullName) {
        hrUpdateFields.push(`full_name = $${hrParamCount}`);
        hrUpdateValues.push(hrFullName);
        hrParamCount++;
      }
      
      if (hrPhone) {
        hrUpdateFields.push(`phone = $${hrParamCount}`);
        hrUpdateValues.push(hrPhone);
        hrParamCount++;
      }

      hrUpdateValues.push(req.user.id);
      await pool.query(
        `UPDATE client_users 
         SET ${hrUpdateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $${hrParamCount}`,
        hrUpdateValues
      );
    }

    res.json({
      success: true,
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

// @route   GET /api/client/jobs
// @desc    Get client's jobs
// @access  Private (Client)
router.get('/jobs', async (req, res) => {
  try {
    const clientId = req.user.client_id;
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT j.*, 
        (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id) as application_count,
        (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id AND candidate_status_id = 
          (SELECT id FROM candidates WHERE id = job_applications.user_id AND status = 'shortlisted')) as shortlisted_count
      FROM jobs j
      WHERE j.client_id = $1
    `;
    
    const queryParams = [clientId];
    let paramCount = 2;

    if (status && status !== 'all') {
      query += ` AND j.job_status = $${paramCount}`;
      queryParams.push(status);
      paramCount++;
    }

    query += ` ORDER BY j.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    queryParams.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, queryParams);

    // Get total count
    const countQuery = status && status !== 'all' 
      ? `SELECT COUNT(*) FROM jobs WHERE client_id = $1 AND job_status = $2`
      : `SELECT COUNT(*) FROM jobs WHERE client_id = $1`;
    
    const countParams = status && status !== 'all' ? [clientId, status] : [clientId];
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

export default router;