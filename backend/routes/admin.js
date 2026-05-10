import express from 'express';
import { getLicenseModel } from '../models/License.js';
import logger from '../utils/logger.js';
import { successResponse, errorResponse, ApiError } from '../utils/errors.js';
import { validateApiKey } from '../middleware/auth.js';
import { applyAdminRateLimit } from '../middleware/rateLimiter.js';

const router = express.Router();

// Apply API key validation and rate limiting to all admin routes
router.use(validateApiKey);
router.use(applyAdminRateLimit);

/**
 * GET /api/v1/admin/licenses
 * 
 * Retrieve all licenses with optional filtering and pagination
 * 
 * Query parameters:
 * - status: 'Active' | 'Suspended'
 * - platform: 'MERN' | 'WordPress' | 'PHP'
 * - invoiceStatus: 'Paid' | 'Unpaid'
 * - page: 1 (default)
 * - limit: 10 (default, max 100)
 * 
 * @example
 * curl -X GET http://localhost:5000/api/v1/admin/licenses?status=Active&platform=MERN \
 *   -H "x-api-key: your-api-key"
 */
router.get('/licenses', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { status, platform, invoiceStatus, page = 1, limit = 10 } = req.query;

    // Validate pagination
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;

    // Build filter
    const where = { isDeleted: false };
    if (status) where.status = status;
    if (platform) where.platform = platform;
    if (invoiceStatus) where.invoiceStatus = invoiceStatus;

    // Query licenses with pagination
    const { count, rows } = await License.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      offset,
      limit: limitNum,
    });

    logger.info('Admin: Retrieved licenses list', {
      count: rows.length,
      total: count,
      page: pageNum,
      limit: limitNum,
    });

    res.status(200).json(successResponse({
      licenses: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count,
        pages: Math.ceil(count / limitNum),
      },
    }, 'Licenses retrieved successfully'));
  } catch (error) {
    logger.error('Admin get licenses error:', error.message);
    next(error);
  }
});

/**
 * GET /api/v1/admin/licenses/:id
 * 
 * Retrieve a single license by ID
 */
router.get('/licenses/:id', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const license = await License.findByPk(req.params.id);

    if (!license || license.isDeleted) {
      return res.status(404).json(
        errorResponse(404, 'Not Found', 'License not found')
      );
    }

    logger.info('Admin: Retrieved license detail', { licenseId: req.params.id });

    res.status(200).json(successResponse(license, 'License retrieved successfully'));
  } catch (error) {
    logger.error('Admin get license error:', error.message);
    next(error);
  }
});

/**
 * POST /api/v1/admin/licenses
 * 
 * Create a new license
 * 
 * Required body:
 * - clientName: string
 * - domainName: string
 * - platform: 'MERN' | 'WordPress' | 'PHP'
 * 
 * Optional body:
 * - expiryDate: ISO date string (e.g., "2025-12-31T23:59:59Z")
 * - invoiceStatus: 'Paid' | 'Unpaid' (default: 'Paid')
 * - notes: string
 * 
 * @example
 * curl -X POST http://localhost:5000/api/v1/admin/licenses \
 *   -H "Content-Type: application/json" \
 *   -H "x-api-key: your-api-key" \
 *   -d '{
 *     "clientName": "Acme Corp",
 *     "domainName": "acme.com",
 *     "platform": "MERN"
 *   }'
 */
router.post('/licenses', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { clientName, domainName, platform, expiryDate, invoiceStatus, notes } = req.body;

    // Validate required fields
    if (!clientName || !domainName || !platform) {
      return res.status(400).json(
        errorResponse(400, 'Bad Request', 'clientName, domainName, and platform are required')
      );
    }

    // Create new license
    const license = await License.create({
      clientName,
      domainName,
      platform,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      invoiceStatus: invoiceStatus || 'Paid',
      notes: notes || '',
    });

    logger.info('Admin: Created new license', {
      licenseId: license.id,
      clientName,
      domain: domainName,
      platform,
    });

    res.status(201).json(successResponse(license, 'License created successfully'));
  } catch (error) {
    logger.error('Admin create license error:', error.message);
    next(error);
  }
});

/**
 * PATCH /api/v1/admin/licenses/:id
 * 
 * Update a license (partial update)
 * 
 * Body can include: clientName, invoiceStatus, expiryDate, notes
 */
router.patch('/licenses/:id', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { clientName, invoiceStatus, expiryDate, notes } = req.body;

    const license = await License.findByPk(req.params.id);

    if (!license || license.isDeleted) {
      return res.status(404).json(
        errorResponse(404, 'Not Found', 'License not found')
      );
    }

    // Update fields if provided
    if (clientName) license.clientName = clientName;
    if (invoiceStatus) license.invoiceStatus = invoiceStatus;
    if (expiryDate !== undefined) license.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (notes) license.notes = notes;

    await license.save();

    logger.info('Admin: Updated license', { licenseId: req.params.id });

    res.status(200).json(successResponse(license, 'License updated successfully'));
  } catch (error) {
    logger.error('Admin update license error:', error.message);
    next(error);
  }
});

/**
 * PATCH /api/v1/admin/licenses/:id/suspend
 * 
 * Suspend a license
 * 
 * Optional body:
 * - reason: string (reason for suspension)
 */
router.patch('/licenses/:id/suspend', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { reason } = req.body;

    const license = await License.findByPk(req.params.id);

    if (!license || license.isDeleted) {
      return res.status(404).json(
        errorResponse(404, 'Not Found', 'License not found')
      );
    }

    await license.suspend(reason || 'Admin suspension');

    logger.info('Admin: Suspended license', {
      licenseId: req.params.id,
      reason: reason || 'Admin suspension',
    });

    res.status(200).json(successResponse(license, 'License suspended successfully'));
  } catch (error) {
    logger.error('Admin suspend license error:', error.message);
    next(error);
  }
});

/**
 * PATCH /api/v1/admin/licenses/:id/resume
 * 
 * Resume a license (only if invoice is paid and not expired)
 * 
 * Optional body:
 * - reason: string (reason for resumption)
 */
router.patch('/licenses/:id/resume', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { reason } = req.body;

    const license = await License.findByPk(req.params.id);

    if (!license || license.isDeleted) {
      return res.status(404).json(
        errorResponse(404, 'Not Found', 'License not found')
      );
    }

    try {
      await license.resume(reason || 'Admin resumption');

      logger.info('Admin: Resumed license', {
        licenseId: req.params.id,
        reason: reason || 'Admin resumption',
      });

      res.status(200).json(successResponse(license, 'License resumed successfully'));
    } catch (resumeError) {
      return res.status(400).json(
        errorResponse(400, 'Cannot Resume', resumeError.message)
      );
    }
  } catch (error) {
    logger.error('Admin resume license error:', error.message);
    next(error);
  }
});

/**
 * DELETE /api/v1/admin/licenses/:id
 * 
 * Soft delete a license (marks as deleted, doesn't remove from DB)
 */
router.delete('/licenses/:id', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const license = await License.findByPk(req.params.id);

    if (!license || license.isDeleted) {
      return res.status(404).json(
        errorResponse(404, 'Not Found', 'License not found')
      );
    }

    license.isDeleted = true;
    await license.save();

    logger.info('Admin: Deleted license', { licenseId: req.params.id });

    res.status(200).json(successResponse(null, 'License deleted successfully'));
  } catch (error) {
    logger.error('Admin delete license error:', error.message);
    next(error);
  }
});

/**
 * PATCH /api/v1/admin/licenses/:id/extend
 * 
 * Extend the expiry date of a license
 * 
 * Required body:
 * - newExpiryDate: ISO date string (e.g., "2026-12-31T23:59:59Z")
 */
router.patch('/licenses/:id/extend', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { newExpiryDate } = req.body;

    if (!newExpiryDate) {
      return res.status(400).json(
        errorResponse(400, 'Bad Request', 'newExpiryDate is required')
      );
    }

    const license = await License.findByPk(req.params.id);

    if (!license || license.isDeleted) {
      return res.status(404).json(
        errorResponse(404, 'Not Found', 'License not found')
      );
    }

    const newDate = new Date(newExpiryDate);
    if (isNaN(newDate.getTime())) {
      return res.status(400).json(
        errorResponse(400, 'Bad Request', 'Invalid date format')
      );
    }

    license.expiryDate = newDate;

    // If license was suspended due to expiry, resume it
    if (license.status === 'Suspended' && license.invoiceStatus === 'Paid') {
      license.status = 'Active';
      license.notes = `License extended until ${newDate.toISOString()}`;
    }

    await license.save();

    logger.info('Admin: Extended license', {
      licenseId: req.params.id,
      newExpiryDate,
    });

    res.status(200).json(successResponse(license, 'License extended successfully'));
  } catch (error) {
    logger.error('Admin extend license error:', error.message);
    next(error);
  }
});

/**
 * GET /api/v1/admin/stats
 * 
 * Get dashboard statistics
 */
router.get('/stats', async (req, res, next) => {
  try {
    const License = getLicenseModel();
    const { Op, sequelize: seq } = await import('sequelize');
    
    const totalLicenses = await License.count({ where: { isDeleted: false } });
    const activeLicenses = await License.count({
      where: {
        status: 'Active',
        invoiceStatus: 'Paid',
        isDeleted: false,
      },
    });
    const suspendedLicenses = await License.count({
      where: {
        status: 'Suspended',
        isDeleted: false,
      },
    });

    // Find expired licenses
    const expiredLicenses = await License.count({
      where: {
        expiryDate: { [Op.lt]: new Date() },
        status: 'Active',
        isDeleted: false,
      },
    });

    // Licenses expiring in next 30 days
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const expiringLicenses = await License.count({
      where: {
        expiryDate: {
          [Op.gte]: new Date(),
          [Op.lte]: thirtyDaysFromNow,
        },
        isDeleted: false,
      },
    });

    // By platform
    const byPlatformData = await License.findAll({
      attributes: [
        'platform',
        [seq.fn('COUNT', seq.col('id')), 'count'],
      ],
      where: { isDeleted: false },
      group: ['platform'],
      raw: true,
    });

    const byPlatform = Object.fromEntries(
      byPlatformData.map((p) => [p.platform, parseInt(p.count)])
    );

    logger.info('Admin: Retrieved statistics');

    res.status(200).json(successResponse({
      totalLicenses,
      activeLicenses,
      suspendedLicenses,
      expiredLicenses,
      expiringLicenses,
      byPlatform,
    }, 'Statistics retrieved successfully'));
  } catch (error) {
    logger.error('Admin stats error:', error.message);
    next(error);
  }
});

export default router;
