import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import pool from '../src/DB/db.js';

dotenv.config();

export const seedAdmin = async () => {
  try {
    console.log('Seeding admin user...');

    // First, check if admin role exists
    const roleCheck = await pool.query(
      'SELECT role_id FROM administrators_roles WHERE role_name = $1',
      ['Super Admin']
    );

    let roleId;
    if (roleCheck.rows.length === 0) {
      // Create admin role
      const roleResult = await pool.query(
        `INSERT INTO administrators_roles (role_id, role_name, administrators_roles_status) 
         VALUES ($1, $2, $3) RETURNING role_id`,
        [1, 'Super Admin', 'active']
      );
      roleId = roleResult.rows[0].role_id;
      console.log('Created Super Admin role');
    } else {
      roleId = roleCheck.rows[0].role_id;
    }

    // Check if admin already exists
    const adminCheck = await pool.query(
      'SELECT id FROM administrators WHERE email = $1',
      [process.env.ADMIN_EMAIL || 'admin@maazinformatics.com']
    );

    if (adminCheck.rows.length > 0) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD || 'Admin@123',
      10
    );

    // Create admin user
    await pool.query(
      `INSERT INTO administrators (
        username, email, password_hash, first_name, 
        last_name, role_id, designation, is_active, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        'admin',
        process.env.ADMIN_EMAIL || 'admin@maazinformatics.com',
        hashedPassword,
        'Super',
        'Admin',
        roleId,
        'System Administrator',
        true,
        'active'
      ]
    );

    console.log('✅ Admin user created successfully!');
    console.log('Email:', process.env.ADMIN_EMAIL || 'admin@maazinformatics.com');
    console.log('Password:', process.env.ADMIN_PASSWORD || 'Admin@123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
};

