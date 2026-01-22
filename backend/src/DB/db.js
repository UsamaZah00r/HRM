import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";

dotenv.config();

// Enhanced connection configuration for Neon PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Required for Neon PostgreSQL
  },
  
  // Critical timeout settings to prevent ETIMEDOUT errors
  connectionTimeoutMillis: 5000,    // 5 seconds for connection
  idleTimeoutMillis: 30000,        // Close idle clients after 30 seconds
  statement_timeout: 10000,        // 10 seconds per query
  query_timeout: 10000,            // 10 seconds total query timeout
  
  // Pool management
  max: 5,                          // Smaller pool for Neon free tier
  min: 1,
  keepAlive: true,
  
  // Neon-specific optimizations
  application_name: 'hrm-backend',
  
  // Network settings
  keepAliveInitialDelayMillis: 10000
});

// Connection event handlers
pool.on('connect', (client) => {
  console.log('🔗 New database client connected');
  
  // Set statement timeout for this client
  client.query('SET statement_timeout = 10000')
    .catch(err => console.warn('Could not set statement timeout:', err.message));
});

pool.on('error', (err, client) => {
  console.error('❌ Unexpected database error on idle client:', err.message);
});

pool.on('remove', (client) => {
  console.log('📤 Database client removed from pool');
});

// Test connection on startup
(async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as time, version() as version');
    console.log('✅ Database connected successfully');
    console.log(`   Time: ${result.rows[0].time}`);
    console.log(`   Version: ${result.rows[0].version.split(',')[0]}`);
    client.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('💡 Make sure your DATABASE_URL in .env is correct');
    console.log('💡 Check if your Neon project is active (not paused)');
    console.log('💡 Verify internet connection and firewall settings');
  }
})();

// Enhanced query function with timeout protection
export const safeQuery = async (text, params = []) => {
  const startTime = Date.now();
  let client;
  
  try {
    // Get client from pool with timeout
    client = await pool.connect();
    
    // Execute query
    const result = await client.query(text, params);
    const queryTime = Date.now() - startTime;
    
    if (queryTime > 1000) {
      console.warn(`⚠️ Slow query (${queryTime}ms): ${text.substring(0, 100)}...`);
    }
    
    return result;
    
  } catch (error) {
    console.error(`❌ Query failed after ${Date.now() - startTime}ms:`, error.message);
    console.error(`   Query: ${text.substring(0, 200)}...`);
    
    // Handle specific Neon errors
    if (error.code === 'ETIMEDOUT' || error.code === 'ECONNREFUSED') {
      throw new Error('Database connection timeout. Please check your internet connection and Neon configuration.');
    }
    
    throw error;
    
  } finally {
    if (client) {
      client.release();
    }
  }
};

// Health check function
export const checkDatabaseHealth = async () => {
  try {
    const result = await safeQuery('SELECT 1 as status');
    return {
      healthy: true,
      status: 'connected',
      latency: result.rows[0]?.status === 1 ? 'ok' : 'unknown'
    };
  } catch (error) {
    return {
      healthy: false,
      status: 'disconnected',
      error: error.message
    };
  }
};

export default pool;