import pool from '../DB/db.js';

export const dbHelpers = {
  // Check if record exists
  recordExists: async (table, id) => {
    const result = await pool.query(
      `SELECT EXISTS(SELECT 1 FROM ${table} WHERE id = $1)`,
      [id]
    );
    return result.rows[0].exists;
  },

  // Get all active jobs for a client
  getActiveJobsCount: async (clientId) => {
    const result = await pool.query(`
      SELECT COUNT(*) as count 
      FROM jobs 
      WHERE client_id = $1 
        AND job_status = 'active' 
        AND (expiry_date IS NULL OR expiry_date >= CURRENT_DATE)
    `, [clientId]);
    return parseInt(result.rows[0].count);
  },

  // Get job applications by job ID
  getJobApplications: async (jobId) => {
    const result = await pool.query(`
      SELECT 
        ja.*,
        c.first_name,
        c.last_name,
        c.email,
        c.phone
      FROM job_applications ja
      JOIN candidates c ON ja.user_id = c.id
      WHERE ja.job_id = $1
      ORDER BY ja.applied_at DESC
    `, [jobId]);
    return result.rows;
  },

  // Get job skills
  getJobSkills: async (jobId) => {
    const result = await pool.query(`
      SELECT s.id, s.skill_name
      FROM job_skills_map jsm
      JOIN skills s ON jsm.skill_id = s.id
      WHERE jsm.job_id = $1
    `, [jobId]);
    return result.rows;
  },

  // Validate client access to job
  validateClientJobAccess: async (jobId, clientId) => {
    const result = await pool.query(
      `SELECT id FROM jobs WHERE id = $1 AND client_id = $2`,
      [jobId, clientId]
    );
    return result.rows.length > 0;
  },

  // Get job with all relations
  getJobWithRelations: async (jobId) => {
    const result = await pool.query(`
      SELECT 
        j.*,
        l.city_name,
        l.country_name,
        jc.category_name,
        c.company_name,
        c.company_email
      FROM jobs j
      LEFT JOIN locations l ON j.location_id = l.id
      LEFT JOIN job_categories jc ON j.category_id = jc.id
      LEFT JOIN clients c ON j.client_id = c.id
      WHERE j.id = $1
    `, [jobId]);
    return result.rows[0];
  }
};