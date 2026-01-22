import dotenv from "dotenv";
import {seedAdmin} from "./scripts/seedAdmin.js"
dotenv.config(); 

import { app } from "./app.js";
import pool from "./src/DB/db.js";

const PORT = process.env.PORT || 5000;

// Graceful shutdown handlers
const shutdownHandlers = [];

// Add database connection cleanup
shutdownHandlers.push(async () => {
  console.log('Closing database connections...');
  try {
    await pool.end();
    console.log('✅ Database connections closed');
  } catch (error) {
    console.error('❌ Error closing database connections:', error.message);
  }
});

// Test database connection with retry logic
const testDatabaseConnection = async (retries = 3, delay = 2000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`Attempting to connect to database (attempt ${attempt}/${retries})...`);
      const res = await pool.query("SELECT 1");
      console.log("✅ Neon PostgreSQL connected successfully");
      return true;
    } catch (error) {
      console.error(`❌ Database connection attempt ${attempt} failed:`, error.message);
      
      if (attempt < retries) {
        console.log(`Waiting ${delay/1000} seconds before next attempt...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        // Increase delay for next attempt (exponential backoff)
        delay *= 2;
      } else {
        console.error('❌ All database connection attempts failed');
        return false;
      }
    }
  }
};

// Get server info
const getServerInfo = () => {
  console.log('='.repeat(50));
  console.log('🚀 HRM System Backend');
  console.log('='.repeat(50));
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Port: ${PORT}`);
  console.log(`🔗 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  console.log(`🗄️  Database: ${process.env.DB_NAME || 'PostgreSQL'}`);
  console.log(`👤 Admin Email: ${process.env.ADMIN_EMAIL || 'Not configured'}`);
  console.log('='.repeat(50));
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  console.error(error.stack);
  
  // Don't exit immediately, log and continue if possible
  console.log('⚠️  Uncaught exception detected, but continuing...');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Promise Rejection at:', promise);
  console.error('Reason:', reason);
  
  // Don't exit immediately
  console.log('⚠️  Unhandled promise rejection detected, but continuing...');
});

// Graceful shutdown function
const gracefulShutdown = async (signal) => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🛑 Received ${signal}, starting graceful shutdown...`);
  
  try {
    // Close server first to stop accepting new connections
    if (server) {
      await new Promise((resolve) => {
        server.close(() => {
          console.log('✅ HTTP server closed');
          resolve();
        });
        
        // Force close after 10 seconds
        setTimeout(() => {
          console.log('⚠️  Forcing server close after timeout');
          resolve();
        }, 10000);
      });
    }
    
    // Run all shutdown handlers
    for (const handler of shutdownHandlers) {
      try {
        await handler();
      } catch (error) {
        console.error('Error in shutdown handler:', error.message);
      }
    }
    
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during graceful shutdown:', error);
    process.exit(1);
  }
};

// Setup signal handlers
const signals = ['SIGINT', 'SIGTERM', 'SIGHUP'];
signals.forEach(signal => {
  process.on(signal, () => gracefulShutdown(signal));
});

// Main startup function
const startServer = async () => {
  try {
    // Display server info
    getServerInfo();
    
    // Test database connection
    const dbConnected = await testDatabaseConnection();
    if (!dbConnected) {
      console.error('❌ Server cannot start without database connection');
      process.exit(1);
    }
    
    // Additional server health checks
    console.log('\n📊 Running health checks...');
    
    // Check if required tables exist
    try {
      const tablesCheck = await pool.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name IN ('administrators', 'clients', 'candidates', 'clients_requests')
      `);
      
      const requiredTables = ['administrators', 'clients', 'candidates', 'clients_requests'];
      const existingTables = tablesCheck.rows.map(row => row.table_name);
      const missingTables = requiredTables.filter(table => !existingTables.includes(table));
      
      if (missingTables.length > 0) {
        console.warn(`⚠️  Missing tables: ${missingTables.join(', ')}`);
        console.warn('⚠️  Please run the database setup script');
      } else {
        console.log('✅ All required tables exist');
      }
    } catch (error) {
      console.warn('⚠️  Could not verify database tables:', error.message);
    }
    
    // Start the server
    const server = app.listen(PORT, () => {
      console.log('\n' + '='.repeat(50));
      console.log(`✅ Server is running on port ${PORT}`);
      console.log('📚 API Documentation:');
      console.log(`   Health Check: http://localhost:${PORT}/health`);
      console.log(`   API Base: http://localhost:${PORT}/api`);
      console.log('='.repeat(50));
      console.log('\n🚀 Ready to accept requests...\n');
    });
    
    // Add server to shutdown handlers
    shutdownHandlers.unshift(async () => {
      if (server) {
        await new Promise((resolve) => server.close(resolve));
      }
    });
    
    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use`);
        console.log('💡 Try:');
        console.log(`   1. Use a different port by setting PORT environment variable`);
        console.log(`   2. Kill the process using port ${PORT}: "lsof -ti:${PORT} | xargs kill"`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', error);
      }
    });
    
    // Monitor server connections
    server.on('connection', (socket) => {
      const clientAddress = `${socket.remoteAddress}:${socket.remotePort}`;
      console.log(`🔗 New connection from ${clientAddress}`);
      
      socket.on('close', () => {
        console.log(`🔌 Connection closed from ${clientAddress}`);
      });
    });
    
    return server;
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
let server;
startServer().then(s => {
  server = s;
}).catch(error => {
  console.error('❌ Fatal error during startup:', error);
  process.exit(1);
});

// Export for testing
export { app, pool };