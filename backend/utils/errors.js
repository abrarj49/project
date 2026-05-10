/**
 * Custom API Error Class
 * Used for consistent error handling across the application
 */
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Helper function to generate consistent error responses
 */
export const errorResponse = (statusCode, message, details = null) => {
  return {
    statusCode,
    message,
    ...(details && { details }),
    timestamp: new Date().toISOString(),
  };
};

/**
 * Helper function to generate consistent success responses
 */
export const successResponse = (data = null, message = 'Success') => {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
};
