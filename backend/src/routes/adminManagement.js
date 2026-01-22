import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { body, validationResult } from 'express-validator';
import pool from '../DB/db.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Debug middleware
router.use((req, res, next) => {
  console.log(`🔍 ADMIN MANAGEMENT - ${req.method} ${req.path}`);
  next();
});

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// Helper function to check if columns exist
const checkColumnExists = async (tableName, columnName) => {
  try {
    const result = await pool.query(
      `SELECT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = $1 
        AND column_name = $2
      )`,
      [tableName, columnName]
    );
    return result.rows[0].exists;
  } catch (error) {
    console.error(`Error checking column ${columnName}:`, error.message);
    return false;
  }
};

// @route   GET /api/admin/management
// @desc    Get all administrators
// @access  Private (Admin)
router.get('/', async (req, res) => {
  console.log('📋 Fetching all administrators...');
  
  try {
    // Warm up database connection with a simple query first
    try {
      await pool.query('SELECT 1');
      console.log('✅ Database connection warmed up');
    } catch (warmupError) {
      console.log('⚠️ Database warmup failed, continuing anyway:', warmupError.message);
    }
    
    // Simple query without JOIN (safer for Neon)
    const result = await pool.query(
      `SELECT 
        a.id, 
        a.username,
        a.email, 
        a.first_name, 
        a.mid_name,
        a.last_name, 
        a.phone,
        a.role_id,
        a.designation,
        a.photo,
        a.is_active, 
        a.status,
        a.created_at, 
        a.updated_at,
        a.last_time
       FROM administrators a
       ORDER BY a.created_at DESC`
    );

    console.log(`✅ Found ${result.rows.length} administrators`);
    
    // Add role_name based on role_id and is_current_user
    const adminsWithRoles = result.rows.map(admin => {
      let roleName = 'Admin';
      if (admin.role_id === 1) roleName = 'Super Admin';
      if (admin.role_id === 2) roleName = 'Admin';
      if (admin.role_id === 3) roleName = 'Moderator';
      
      return {
        ...admin,
        role_name: roleName,
        is_current_user: admin.id === req.user.id
      };
    });
    
    res.json({
      success: true,
      data: adminsWithRoles
    });

  } catch (error) {
    console.error('❌ Get administrators error:', error.message);
    
    // Try even simpler fallback with timeout
    try {
      console.log('🔄 Attempting simple fallback with timeout...');
      
      // Set a timeout for the fallback query
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database timeout')), 3000);
      });
      
      const queryPromise = pool.query(
        `SELECT 
          id, username, email, first_name, last_name, role_id, is_active, created_at
         FROM administrators 
         ORDER BY created_at DESC`
      );
      
      // Race between query and timeout
      const fallbackResult = await Promise.race([queryPromise, timeoutPromise]);
      
      const fallbackAdmins = fallbackResult.rows.map(admin => ({
        id: admin.id,
        username: admin.username,
        email: admin.email,
        first_name: admin.first_name,
        last_name: admin.last_name,
        role_id: admin.role_id,
        role_name: admin.role_id === 1 ? 'Super Admin' : 'Admin',
        is_active: admin.is_active,
        status: admin.is_active ? 'active' : 'inactive',
        created_at: admin.created_at,
        is_current_user: admin.id === req.user.id
      }));
      
      console.log(`✅ Fallback successful, returning ${fallbackAdmins.length} admins`);
      
      return res.json({
        success: true,
        data: fallbackAdmins
      });
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError.message);
      
      // Return empty array instead of 401
      console.log('⚠️ Returning empty array due to database issues');
      return res.json({
        success: true,
        data: []
      });
    }
  }
});

// @route   POST /api/admin/management
// @desc    Create new admin
// @access  Private (Admin)
router.post('/', async (req, res) => {
  console.log('🆕 Creating new admin with data:', req.body);
  
  try {
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      username,
      midName,
      phone,
      roleId = 1, // Default to basic admin role
      designation,
      isActive = true 
    } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, first name, and last name are required'
      });
    }

    // Check if email already exists
    console.log(`🔍 Checking if email exists: ${email}`);
    const emailCheck = await pool.query(
      'SELECT id FROM administrators WHERE email = $1',
      [email]
    );

    if (emailCheck.rows.length > 0) {
      console.log('❌ Email already exists');
      return res.status(400).json({
        success: false,
        message: 'Admin email already exists'
      });
    }

    // Check if username already exists (if provided)
    if (username) {
      const usernameCheck = await pool.query(
        'SELECT id FROM administrators WHERE username = $1',
        [username]
      );

      if (usernameCheck.rows.length > 0) {
        console.log('❌ Username already exists');
        return res.status(400).json({
          success: false,
          message: 'Username already exists'
        });
      }
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate username from email if not provided
    const finalUsername = username || email.split('@')[0];

    // Verify role exists
    const roleCheck = await pool.query(
      'SELECT role_id FROM administrators_roles WHERE role_id = $1',
      [roleId]
    );

    if (roleCheck.rows.length === 0) {
      console.log('❌ Role not found:', roleId);
      return res.status(400).json({
        success: false,
        message: 'Specified role does not exist'
      });
    }

    // Create admin
    const result = await pool.query(
      `INSERT INTO administrators (
        username, email, password_hash, 
        first_name, mid_name, last_name, 
        phone, role_id, designation, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING 
        id, username, email, first_name, mid_name, last_name, 
        phone, role_id, designation, is_active, status, created_at`,
      [
        finalUsername,
        email,
        hashedPassword,
        firstName,
        midName || null,
        lastName,
        phone || null,
        roleId,
        designation || null,
        isActive
      ]
    );

    const newAdmin = result.rows[0];
    console.log('✅ Admin created successfully:', newAdmin);

    res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      data: newAdmin
    });

  } catch (error) {
    console.error('❌ Create admin error:', error.message);
    console.error('❌ Error stack:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating admin',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/admin/management/roles
// @desc    Get all admin roles
// @access  Private (Admin)
router.get('/roles', async (req, res) => {
  console.log('📋 Fetching admin roles...');
  
  try {
    // First, let's check what columns actually exist in the table
    const columnsExist = {
      description: await checkColumnExists('administrators_roles', 'description'),
      permissions: await checkColumnExists('administrators_roles', 'permissions'),
      status: await checkColumnExists('administrators_roles', 'administrators_roles_status')
    };
    
    console.log('🔍 Columns that exist:', columnsExist);
    
    // Build dynamic query based on available columns
    let selectColumns = 'role_id, role_name, created_at, updated_at';
    
    if (columnsExist.description) {
      selectColumns += ', description';
    } else {
      selectColumns += ', NULL as description';
    }
    
    if (columnsExist.permissions) {
      selectColumns += ', permissions';
    } else {
      selectColumns += ", '[]'::jsonb as permissions";
    }
    
    if (columnsExist.status) {
      selectColumns += ', administrators_roles_status as status';
    } else {
      selectColumns += ", 'active' as status";
    }
    
    console.log('🔍 Using query columns:', selectColumns);
    
    const result = await pool.query(
      `SELECT ${selectColumns} 
       FROM administrators_roles 
       ORDER BY role_name`
    );

    console.log(`✅ Found ${result.rows.length} admin roles`);
    
    // Ensure all roles have required fields with defaults
    const rolesWithDefaults = result.rows.map(role => ({
      role_id: role.role_id,
      role_name: role.role_name,
      description: role.description || '',
      permissions: role.permissions || [],
      status: role.status || 'active',
      created_at: role.created_at,
      updated_at: role.updated_at || role.created_at
    }));

    res.json({
      success: true,
      data: rolesWithDefaults
    });

  } catch (error) {
    console.error('❌ Get roles error:', error.message);
    console.error('❌ Error details:', error);
    
    // Provide helpful error message
    let errorMessage = 'Failed to fetch admin roles';
    
    if (error.message.includes('does not exist')) {
      errorMessage = 'Database table or column mismatch. Please check the administrators_roles table structure.';
    }
    
    // Try a simpler fallback query
    try {
      console.log('🔄 Attempting fallback query...');
      const fallbackResult = await pool.query(
        `SELECT role_id, role_name, created_at 
         FROM administrators_roles 
         ORDER BY role_name`
      );
      
      const fallbackRoles = fallbackResult.rows.map(role => ({
        role_id: role.role_id,
        role_name: role.role_name,
        description: '',
        permissions: [],
        status: 'active',
        created_at: role.created_at,
        updated_at: role.created_at
      }));
      
      console.log(`✅ Fallback successful, returning ${fallbackRoles.length} roles`);
      
      return res.json({
        success: true,
        data: fallbackRoles
      });
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError.message);
      
      // If even fallback fails, return empty array
      console.log('⚠️ Returning empty roles array');
      return res.json({
        success: true,
        data: []
      });
    }
  }
});

// @route   PUT /api/admin/management/:id/status
// @desc    Update admin status (activate/deactivate)
// @access  Private (Admin)
router.put('/:id/status', [
  body('isActive').isBoolean().withMessage('isActive must be boolean')
], async (req, res) => {
  console.log(`🔄 Updating admin ${req.params.id} status to:`, req.body.isActive);
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Prevent deactivating self
    if (parseInt(id) === req.user.id && !isActive) {
      console.log('❌ User tried to deactivate themselves');
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account'
      });
    }

    const result = await pool.query(
      `UPDATE administrators 
       SET is_active = $1, updated_at = CURRENT_TIMESTAMP,
           status = $2
       WHERE id = $3
       RETURNING id, email, first_name, last_name, is_active, status`,
      [isActive, isActive ? 'active' : 'inactive', parseInt(id)]
    );

    if (result.rows.length === 0) {
      console.log('❌ Admin not found with ID:', id);
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    console.log('✅ Admin status updated:', result.rows[0]);
    
    res.json({
      success: true,
      message: `Admin ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: result.rows[0]
    });

  } catch (error) {
    console.error('❌ Update admin status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/admin/management/:id
// @desc    Delete admin (soft delete by deactivating)
// @access  Private (Admin)
router.delete('/:id', async (req, res) => {
  console.log(`🗑️ Deleting admin ${req.params.id}`);
  
  try {
    const { id } = req.params;

    // Prevent deleting self
    if (parseInt(id) === req.user.id) {
      console.log('❌ User tried to delete themselves');
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    // Soft delete by deactivating
    const result = await pool.query(
      `UPDATE administrators 
       SET is_active = false, status = 'inactive', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND is_active = true
       RETURNING id, email`,
      [parseInt(id)]
    );

    if (result.rows.length === 0) {
      console.log('❌ Admin not found or already inactive');
      return res.status(404).json({
        success: false,
        message: 'Admin not found or already inactive'
      });
    }

    console.log('✅ Admin deactivated:', result.rows[0]);
    
    res.json({
      success: true,
      message: 'Admin deactivated successfully'
    });

  } catch (error) {
    console.error('❌ Delete admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/management/:id/reset-password
// @desc    Reset admin password
// @access  Private (Admin)
router.put('/:id/reset-password', [
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  console.log(`🔑 Resetting password for admin ${req.params.id}`);
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }

  try {
    const { id } = req.params;
    const { password } = req.body;

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `UPDATE administrators 
       SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, email`,
      [hashedPassword, parseInt(id)]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    res.json({
      success: true,
      message: 'Password reset successfully',
      data: {
        adminId: result.rows[0].id,
        email: result.rows[0].email,
        newPassword: password // Only returned for admin who reset it
      }
    });

  } catch (error) {
    console.error('❌ Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;