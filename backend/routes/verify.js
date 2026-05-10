import express from 'express';
import { getLicenseModel } from '../models/License.js';
import logger from '../utils/logger.js';
import { successResponse, errorResponse, ApiError } from '../utils/errors.js';
import { applyVerifyRateLimit } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * POST /api/v1/verify
 * 
 * Public endpoint to verify a license
 * Accepts: domainName, licenseKey (both required)
 * Returns: { status: "active" | "suspended" }
 * 
 * This is the main endpoint that client applications will call to verify their license
 * 
 * @example
 * curl -X POST http://localhost:5000/api/v1/verify \
 *   -H "Content-Type: application/json" \
 *   -d '{"domainName":"example.com","licenseKey":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}'
 */
router.post('/verify', applyVerifyRateLimit, async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { domainName, licenseKey } = req.body;

    // Validate input
    if (!domainName || !licenseKey) {
      logger.warn('Verify request with missing parameters', {
        ip: req.ip,
        hasdomainName: !!domainName,
        haslicenseKey: !!licenseKey,
      });
      return res.status(400).json(
        errorResponse(400, 'Bad Request', 'domainName and licenseKey are required')
      );
    }

    // Normalize domain name
    const normalizedDomain = domainName.toLowerCase().trim();

    // Find license in database
    const license = await License.findOne({
      where: {
        domainName: normalizedDomain,
        licenseKey,
        isDeleted: false,
      },
    });

    // License not found
    if (!license) {
      logger.warn('License verification failed: Not found', {
        domain: normalizedDomain,
        ip: req.ip,
      });
      return res.status(200).json({
        status: 'invalid',
        message: 'License not found',
      });
    }

    // Check if license is valid
    const isValid = license.isValid();

    // Update last checked timestamp and IP
    license.lastChecked = new Date();
    license.lastCheckedIp = req.ip;
    await license.save();

    // Return response based on license status
    const response = {
      status: isValid ? 'active' : 'suspended',
      message: isValid ? 'License is active and valid' : 'License is suspended',
    };

    // Log the verification
    const logLevel = isValid ? 'info' : 'warn';
    logger[logLevel](`License verified: ${response.status}`, {
      clientName: license.clientName,
      domain: license.domainName,
      platform: license.platform,
      ip: req.ip,
    });

    res.status(200).json(response);
  } catch (error) {
    logger.error('Verify endpoint error:', error.message);
    next(error);
  }
});

export default router;
