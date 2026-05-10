import logger from '../utils/logger.js';
import { errorResponse } from '../utils/errors.js';

/**
 * Global error handler middleware
 * Catches all errors and returns consistent error response format
 * 
 * IMPORTANT: This middleware must be registered AFTER all other routes and middleware
 */
export const globalErrorHandler = (err, req, res, next) => {
  // Default error values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    const details = Object.values(err.errors).map((e) => e.message);
    logger.warn('Validation error:', details);
    return res.status(statusCode).json(
      errorResponse(statusCode, message, details)
    );
  }

  // Handle Mongoose duplicate key errors
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate Entry';
    const field = Object.keys(err.keyValue)[0];
    const details = `${field} already exists`;
    logger.warn('Duplicate key error:', details);
    return res.status(statusCode).json(
      errorResponse(statusCode, message, details)
    );
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
    logger.warn('Cast error:', err.message);
    return res.status(statusCode).json(
      errorResponse(statusCode, message, err.message)
    );
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid Token';
    logger.warn('JWT error:', err.message);
    return res.status(statusCode).json(
      errorResponse(statusCode, message)
    );
  }

  // Log the error
  if (statusCode >= 500) {
    logger.error('Server error:', {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      ip: req.ip,
    });
  } else {
    logger.warn('Client error:', {
      statusCode,
      message,
      path: req.path,
      ip: req.ip,
    });
  }

  // Return error response
  return res.status(statusCode).json(
    errorResponse(statusCode, message)
  );
};

/**
 * 404 Not Found handler
 * Should be registered after all routes
 */
export const notFoundHandler = (req, res) => {
  logger.warn('Route not found:', {
    method: req.method,
    path: req.path,
    ip: req.ip,
  });

  res.status(404).json(
    errorResponse(404, 'Not Found', `Route ${req.method} ${req.path} does not exist`)
  );
};
