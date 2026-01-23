import pool from '../src/DB/db.js';

async function seedJobs() {
  try {
    console.log('🌱 Seeding jobs data...');

    // Insert sample job categories
    await pool.query(`
      INSERT INTO job_categories (category_name) VALUES
      ('Information Technology'),
      ('Healthcare'),
      ('Finance'),
      ('Education'),
      ('Sales & Marketing'),
      ('Engineering'),
      ('Human Resources'),
      ('Customer Service')
      ON CONFLICT DO NOTHING;
    `);

    // Insert sample locations
    await pool.query(`
      INSERT INTO locations (city_name, country_name) VALUES
      ('Karachi', 'Pakistan'),
      ('Lahore', 'Pakistan'),
      ('Islamabad', 'Pakistan'),
      ('Rawalpindi', 'Pakistan'),
      ('Faisalabad', 'Pakistan')
      ON CONFLICT DO NOTHING;
    `);

    // Insert sample skills
    await pool.query(`
      INSERT INTO skills (skill_name) VALUES
      ('JavaScript'),
      ('React'),
      ('Node.js'),
      ('Python'),
      ('Java'),
      ('SQL'),
      ('AWS'),
      ('Docker'),
      ('Communication'),
      ('Leadership')
      ON CONFLICT DO NOTHING;
    `);

    console.log('✅ Seed data inserted successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    process.exit();
  }
}

seedJobs();