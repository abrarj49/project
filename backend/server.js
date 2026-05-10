import 'express-async-errors';
import express from 'express';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectDB } from './db/connection.js';
import { customCorsMiddleware } from './middleware/cors.js';
import { requestLogger, validateApiKey } from './middleware/auth.js';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js';
import verifyRoutes from './routes/verify.js';
import adminRoutes from './routes/admin.js';
import { setupExpiryCheckJob, manualExpiryCheck } from './jobs/expiryCheck.js';
import logger from './utils/logger.js';
import { successResponse } from './utils/errors.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 5000;

// ============================================================================
// MIDDLEWARE SETUP
// ============================================================================

// Security middleware
app.use(helmet());

// Body parsing middleware
app.use(express.json({ limit: '10kb' })); // Limit payload size to prevent abuse
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// CORS middleware
app.use(customCorsMiddleware);

// Request logging middleware
app.use(requestLogger);

// ============================================================================
// API ROUTES
// ============================================================================

/**
 * Health check endpoint (no auth required)
 * Used to verify the server is running
 */
app.get('/health', (req, res) => {
  res.status(200).json(successResponse({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }, 'Server is running'));
});

/**
 * Admin status endpoint (requires API key)
 * Returns server and database status
 */
app.get('/api/v1/admin/status', validateApiKey, async (req, res) => {
  try {
    res.status(200).json(successResponse({
      status: 'ok',
      database: 'sqlite',
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
    }, 'Admin status retrieved successfully'));
  } catch (error) {
    res.status(500).json({ error: 'Failed to get status' });
  }
});

/**
 * Mount public routes
 * POST /api/v1/verify - License verification
 */
app.use('/api/v1', verifyRoutes);

/**
 * Mount admin routes (all require API key)
 * GET /api/v1/admin/licenses - List licenses
 * POST /api/v1/admin/licenses - Create license
 * PATCH /api/v1/admin/licenses/:id - Update license
 * etc.
 */
app.use('/api/v1/admin', adminRoutes);

/**
 * Manual trigger for expiry check (useful for testing)
 * POST /api/v1/admin/trigger-expiry-check
 */
app.post('/api/v1/admin/trigger-expiry-check', validateApiKey, async (req, res, next) => {
  try {
    const result = await manualExpiryCheck();
    res.status(200).json(successResponse(result, 'Expiry check triggered successfully'));
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler (must be after all routes)
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(globalErrorHandler);

// ============================================================================
// SERVER STARTUP
// ============================================================================

const startServer = async () => {
  try {
    // Connect to SQLite database and initialize models
    await connectDB();

    // Setup cron jobs
    setupExpiryCheckJob();

    // Start Express server
    app.listen(PORT, () => {
      logger.info(`✓ Server running on http://localhost:${PORT}`);
      logger.info(`✓ Environment: ${process.env.NODE_ENV}`);
      logger.info(`✓ Database: SQLite (data/licensing.db)`);
      logger.info(`✓ License verification endpoint: POST http://localhost:${PORT}/api/v1/verify`);
      logger.info(`✓ Admin dashboard endpoint: GET http://localhost:${PORT}/api/v1/admin/licenses`);
      logger.info(`✓ Health check endpoint: GET http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server
startServer();

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

export default app;
