import logger from '../utils/logger.js';
import { errorResponse } from '../utils/errors.js';

/**
 * Custom CORS middleware configuration
 * - /api/v1/verify: Accept all origins (public verification endpoint)
 * - /api/v1/admin/*: Restrict to specific origins or localhost
 */
export const customCorsMiddleware = (req, res, next) => {
  const allowedAdminOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    process.env.ADMIN_DASHBOARD_URL,
  ].filter(Boolean);

  const origin = req.get('Origin');

  // Verify endpoint: Allow all origins
  if (req.path.startsWith('/api/v1/verify')) {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key, X-Signature');
    res.header('Access-Control-Max-Age', '86400');
  }
  // Admin endpoints: Restrict to allowed origins
  else if (req.path.startsWith('/api/v1/admin')) {
    if (origin && allowedAdminOrigins.includes(origin)) {
      res.header('Access-Control-Allow-Origin', origin);
      res.header('Access-Control-Allow-Credentials', 'true');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key, X-Signature');
      res.header('Access-Control-Max-Age', '86400');
    } else if (origin) {
      logger.warn('CORS request from unauthorized origin', {
        origin,
        path: req.path,
        ip: req.ip,
      });
      return res.status(403).json(
        errorResponse(403, 'CORS Policy Violation', `Origin ${origin} is not allowed`)
      );
    }
  }

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
};

export default customCorsMiddleware;
