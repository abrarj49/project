import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible';
import logger from '../utils/logger.js';
import { errorResponse } from '../utils/errors.js';

/**
 * Rate limiter for public verify endpoint
 * Allows 100 requests per 15 minutes (900 seconds) per IP
 */
const verifyLimiter = new RateLimiterMemory({
  points: parseInt(process.env.RATE_LIMIT_POINTS) || 100,
  duration: parseInt(process.env.RATE_LIMIT_DURATION) || 900,
  blockDurationMs: 60000, // Block for 1 minute after limit exceeded
});

/**
 * Rate limiter for admin endpoints
 * Allows 50 requests per 15 minutes per IP (stricter than public)
 */
const adminLimiter = new RateLimiterMemory({
  points: 50,
  duration: 900,
  blockDurationMs: 300000, // Block for 5 minutes
});

/**
 * Middleware factory to apply rate limiting
 * @param {RateLimiterMemory} limiter - The rate limiter instance
 * @param {string} keyPrefix - Prefix for rate limit key (to differentiate endpoints)
 * @returns {Function} Express middleware
 */
const rateLimitMiddleware = (limiter, keyPrefix = '') => {
  return async (req, res, next) => {
    try {
      const key = `${keyPrefix}:${req.ip}`;
      await limiter.consume(key);

      // Add remaining points to response headers for client visibility
      res.set('X-RateLimit-Limit', limiter.points);
      res.set('X-RateLimit-Remaining', limiter.points - 1);

      next();
    } catch (rateLimiterRes) {
      if (rateLimiterRes instanceof RateLimiterRes) {
        const retryAfter = Math.round(rateLimiterRes.msBeforeNext / 1000) || 60;

        logger.warn('Rate limit exceeded', {
          ip: req.ip,
          path: req.path,
          retryAfter,
          remainingPoints: rateLimiterRes.remainingPoints,
        });

        res.set('Retry-After', retryAfter);
        return res.status(429).json(
          errorResponse(429, 'Too Many Requests', `Please try again in ${retryAfter} seconds`)
        );
      } else {
        // If an error occurred, log it but don't block the request
        logger.error('Rate limiter error:', rateLimiterRes.message);
        next();
      }
    }
  };
};

/**
 * Export middleware functions
 */
export const applyVerifyRateLimit = rateLimitMiddleware(verifyLimiter, 'verify');
export const applyAdminRateLimit = rateLimitMiddleware(adminLimiter, 'admin');

export { verifyLimiter, adminLimiter };
