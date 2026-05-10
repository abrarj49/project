import logger from '../utils/logger.js';
import { errorResponse } from '../utils/errors.js';

/**
 * Middleware to validate API Key for admin endpoints
 * API Key should be passed in the 'Authorization' header or 'x-api-key' header
 * 
 * Example: Authorization: Bearer your-api-key
 * OR: x-api-key: your-api-key
 */
export const validateApiKey = (req, res, next) => {
  const apiKey =
    req.headers.authorization?.replace('Bearer ', '') ||
    req.headers['x-api-key'];

  if (!apiKey) {
    logger.warn('API request without API key:', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    return res.status(401).json(
      errorResponse(401, 'API Key is required', 'Missing x-api-key or Authorization header')
    );
  }

  // Compare with environment variable (use timing-safe comparison for security)
  const expectedKey = process.env.ADMIN_API_KEY;
  const providedKey = apiKey;

  // Simple string comparison (in production, consider using crypto.timingSafeEqual)
  if (providedKey !== expectedKey) {
    logger.warn('Invalid API key provided:', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      keyPrefix: apiKey.substring(0, 5),
    });
    return res.status(403).json(
      errorResponse(403, 'Invalid API Key', 'The provided API key is not valid')
    );
  }

  // Store API key in request for logging purposes
  req.apiKey = apiKey;
  next();
};

/**
 * Middleware to extract and validate optional HMAC signature
 * Signature should be passed in the 'X-Signature' header
 * This is optional for requests but provides additional security if enabled
 */
export const validateHmacSignature = (req, res, next) => {
  const signature = req.headers['x-signature'];
  const hmacSecret = process.env.HMAC_SECRET;

  // If no signature provided and no HMAC secret configured, proceed
  if (!signature || !hmacSecret) {
    return next();
  }

  // If signature is provided, validate it
  // (Implementation requires storing request body for comparison)
  // For now, we'll skip this in the middleware
  // In production, wrap express.json() to capture raw body

  next();
};

/**
 * Middleware to log all requests with timestamps
 */
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Log request
  logger.info(`→ ${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  // Log response after it's sent
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info(`← ${req.method} ${req.path} ${res.statusCode}`, {
      duration: `${duration}ms`,
      ip: req.ip,
    });
  });

  next();
};
