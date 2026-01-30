import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";

dotenv.config();

// Local PostgreSQL connection configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  
  // SSL is optional for local development
  ssl: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: false
  } : false,
  
  // Connection pool settings optimized for local development
  connectionTimeoutMillis: 5000,    // 5 seconds for connection
  idleTimeoutMillis: 30000,        // Close idle clients after 30 seconds
  max: 10,                         // Larger pool for local development
  min: 2,                          // Keep minimum connections ready
  allowExitOnIdle: true,          // Allow Node.js to exit when idle
  
  // Performance optimizations
  statement_timeout: 30000,        // 30 seconds per query (longer for dev)
  query_timeout: 30000,            // 30 seconds total query timeout
  keepAlive: true,
  
  // Local development optimizations
  application_name: 'hrm-backend-local',
  
  // Connection settings for better local performance
  keepAliveInitialDelayMillis: 0,
  
  // Parse dates as strings (easier debugging)
  parseInputDatesAsUTC: false
});

// Connection event handlers
pool.on('connect', (client) => {
  console.log('🔗 New database client connected');
  
  // Set session variables for better performance
  client.query('SET statement_timeout = 30000')
    .catch(err => console.warn('Could not set statement timeout:', err.message));
  
  // Set timezone for consistency
  client.query("SET TIME ZONE 'UTC'")
    .catch(err => console.warn('Could not set timezone:', err.message));
});

pool.on('error', (err, client) => {
  console.error('❌ Database error:', err.message);
  console.error('Error details:', {
    code: err.code,
    severity: err.severity,
    position: err.position
  });
});

pool.on('remove', (client) => {
  console.log('📤 Database client removed from pool');
});

// Test connection on startup with detailed info
(async () => {
  try {
    const client = await pool.connect();
    console.log('🔍 Testing database connection...');
    
    // Get database info
    const [timeResult, versionResult, dbInfo] = await Promise.all([
      client.query('SELECT NOW() as time, current_database() as db_name'),
      client.query('SELECT version() as version'),
      client.query(`
        SELECT 
          count(*) as total_connections,
          (SELECT count(*) FROM pg_stat_activity WHERE state = 'active') as active_connections
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `)
    ]);
    
    console.log('✅ Database connected successfully');
    console.log(`   Database: ${timeResult.rows[0].db_name}`);
    console.log(`   Time: ${timeResult.rows[0].time}`);
    console.log(`   PostgreSQL: ${versionResult.rows[0].version.split(',')[0]}`);
    console.log(`   Connections: ${dbInfo.rows[0].total_connections} total, ${dbInfo.rows[0].active_connections} active`);
    
    // List tables if database is not empty
    try {
      const tables = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name
      `);
      
      if (tables.rows.length > 0) {
        console.log(`   Tables: ${tables.rows.length} found`);
        if (tables.rows.length <= 10) {
          console.log(`   ${tables.rows.map(t => t.table_name).join(', ')}`);
        }
      } else {
        console.log('   ℹ️ No tables found. Run the setup script to create tables.');
      }
    } catch (tableError) {
      // Ignore if tables don't exist yet
    }
    
    client.release();
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('Error details:', {
      code: error.code,
      stack: error.stack?.split('\n')[0] // Show first line of stack trace
    });
    
    console.log('\n💡 Troubleshooting tips for LOCAL PostgreSQL:');
    console.log('   1. Make sure PostgreSQL is running:');
    console.log('      - Windows: Check Services (postgresql-x64-XX)');
    console.log('      - Mac/Linux: Run "sudo service postgresql status"');
    console.log('   2. Check your DATABASE_URL in .env file:');
    console.log(`      Current: ${process.env.DATABASE_URL ? '✓ Set' : '✗ Not set'}`);
    console.log('   3. Default connection strings:');
    console.log('      postgresql://postgres:password@localhost:5432/recruitment_db');
    console.log('   4. Create database if not exists:');
    console.log('      $ createdb recruitment_db');
    console.log('   5. Check if port 5432 is available:');
    console.log('      $ netstat -an | grep 5432');
    
    // Exit if database connection is critical
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
})();

// Enhanced query function with better error handling
export const safeQuery = async (text, params = []) => {
  const startTime = Date.now();
  let client;
  
  try {
    // Get client from pool with timeout
    client = await pool.connect();
    
    // Log slow queries in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`📝 Executing query: ${text.substring(0, 100)}${text.length > 100 ? '...' : ''}`);
    }
    
    // Execute query
    const result = await client.query(text, params);
    const queryTime = Date.now() - startTime;
    
    // Log slow queries
    if (queryTime > 5000) {
      console.warn(`⚠️ SLOW QUERY (${queryTime}ms): ${text.substring(0, 150)}...`);
      console.warn(`   Parameters: ${JSON.stringify(params)}`);
    } else if (process.env.NODE_ENV === 'development' && queryTime > 1000) {
      console.log(`⏱️ Query took ${queryTime}ms`);
    }
    
    return result;
    
  } catch (error) {
    const queryTime = Date.now() - startTime;
    console.error(`❌ Query failed after ${queryTime}ms:`, error.message);
    
    // Provide more helpful error messages
    console.error(`   Query: ${text.substring(0, 200)}${text.length > 200 ? '...' : ''}`);
    if (params.length > 0) {
      console.error(`   Params: ${JSON.stringify(params)}`);
    }
    
    // Handle specific PostgreSQL errors
    switch (error.code) {
      case '23505': // Unique violation
        throw new Error('Duplicate entry. This record already exists.');
      case '23503': // Foreign key violation
        throw new Error('Referenced record does not exist.');
      case '23502': // Not null violation
        throw new Error('Required field is missing.');
      case '42601': // Syntax error
        throw new Error('Invalid SQL syntax.');
      case '42P01': // Undefined table
        throw new Error('Database table does not exist. Run setup script.');
      case '28P01': // Authentication failed
        throw new Error('Database authentication failed. Check username/password.');
      case 'ECONNREFUSED':
        throw new Error('Cannot connect to database. Make sure PostgreSQL is running.');
      default:
        throw error;
    }
    
  } finally {
    if (client) {
      client.release();
    }
  }
};

// Enhanced health check with detailed diagnostics
export const checkDatabaseHealth = async () => {
  const startTime = Date.now();
  
  try {
    const [statusResult, poolResult] = await Promise.all([
      safeQuery('SELECT 1 as status, NOW() as timestamp'),
      safeQuery(`
        SELECT 
          count(*) as total_connections,
          (SELECT count(*) FROM pg_stat_activity WHERE state = 'active') as active_connections,
          (SELECT count(*) FROM pg_stat_activity WHERE state = 'idle') as idle_connections
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `)
    ]);
    
    const responseTime = Date.now() - startTime;
    
    return {
      healthy: true,
      status: 'connected',
      responseTime: `${responseTime}ms`,
      timestamp: statusResult.rows[0].timestamp,
      connections: {
        total: poolResult.rows[0].total_connections,
        active: poolResult.rows[0].active_connections,
        idle: poolResult.rows[0].idle_connections
      }
    };
    
  } catch (error) {
    return {
      healthy: false,
      status: 'disconnected',
      error: error.message,
      errorCode: error.code,
      responseTime: `${Date.now() - startTime}ms`
    };
  }
};

// Utility functions for development
export const resetConnectionPool = async () => {
  try {
    await pool.end();
    console.log('♻️ Connection pool reset');
    return true;
  } catch (error) {
    console.error('Failed to reset connection pool:', error.message);
    return false;
  }
};

// Export the pool for direct use when needed
export default pool;