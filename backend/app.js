import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

// Import routes
import authRoutes from "./src/routes/auth.js";
import adminRoutes from "./src/routes/admin.js";
import clientRoutes from "./src/routes/client.js";
import candidateRoutes from "./src/routes/candidate.js";
import adminClientRequestsRoutes from './src/routes/adminClientRequests.js';
import adminManagementRoutes from './src/routes/adminManagement.js';
import clientJobsRoutes from './src/routes/clientJobs.js';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Enhanced CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL ? 
    process.env.FRONTEND_URL.split(',') : 
    ['http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400 // 24 hours
};

// Security middleware with enhanced configuration
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  // Remove contentSecurityPolicy for now to avoid issues
  contentSecurityPolicy: false
}));

// CORS configuration
app.use(cors(corsOptions));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Rate limiting with different limits for different endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false
  // Removed custom keyGenerator to fix IPv6 issue
});

// More strict limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 attempts per hour for auth
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
  // Removed custom keyGenerator to fix IPv6 issue
});

// Apply rate limiting
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api', apiLimiter);


// Test route without rate limiting
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API is working!',
    timestamp: new Date().toISOString()
  });
});

// Body parser middleware with limits
app.use(express.json({
  limit: '10mb', // Limit JSON payload size
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({
  extended: true,
  limit: '10mb',
  parameterLimit: 10000 // Increase parameter limit if needed
}));

// Request logging with different formats based on environment
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Detailed logs for development
} else {
  app.use(morgan('combined', {
    skip: (req, res) => res.statusCode < 400, // Only log errors in production
  }));
}

// Add request ID to each request for tracking
app.use((req, res, next) => {
  req.requestId = Date.now().toString(36) + Math.random().toString(36).substr(2);
  next();
});

// Request timing middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// Enhanced health check route
app.get('/health', (req, res) => {
  const healthCheck = {
    success: true,
    message: 'HRM Backend is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0',
    requestId: req.requestId
  };
  res.json(healthCheck);
});

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/admin/client-requests', adminClientRequestsRoutes);
app.use('/api/admin/management', adminManagementRoutes);
app.use('/api/client/jobs', clientJobsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    success: false,
    message,
    requestId: req.requestId,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestId: req.requestId,
    path: req.originalUrl
  });
});

export { app };