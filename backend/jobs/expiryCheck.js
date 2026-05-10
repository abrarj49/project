import cron from 'node-cron';
import { getLicenseModel } from '../models/License.js';
import logger from '../utils/logger.js';

/**
 * Cron job to automatically suspend expired licenses
 * Runs daily at 2:00 AM (configurable via EXPIRY_CHECK_SCHEDULE)
 * 
 * This job:
 * 1. Finds all licenses with expiryDate in the past
 * 2. Marks them as 'Suspended'
 * 3. Logs the action
 */
export const setupExpiryCheckJob = () => {
  const schedule = process.env.EXPIRY_CHECK_SCHEDULE || '0 2 * * *'; // Default: 2 AM daily

  logger.info('Setting up expiry check cron job', { schedule });

  // Schedule the job
  const job = cron.schedule(schedule, async () => {
    try {
      const License = getLicenseModel();
      logger.info('Running license expiry check job');

      // Find all licenses that have expired
      const expiredLicenses = await License.findExpired();

      if (expiredLicenses.length === 0) {
        logger.info('Expiry check completed: No expired licenses found');
        return;
      }

      // Suspend each expired license
      const suspensionPromises = expiredLicenses.map((license) =>
        license.suspend(`Auto-suspended: License expired on ${license.expiryDate.toISOString()}`)
      );

      await Promise.all(suspensionPromises);

      logger.info('Expiry check completed', {
        suspendedCount: expiredLicenses.length,
      });

      // Optional: Send notification email to clients about expiring licenses
      // Implement email notification here if needed
    } catch (error) {
      logger.error('Error in expiry check cron job:', error.message);
    }
  });

  // Validate cron expression
  if (!job) {
    logger.error('Invalid cron schedule expression:', schedule);
    throw new Error(`Invalid cron schedule: ${schedule}`);
  }

  logger.info('Expiry check cron job started successfully');
  return job;
};

/**
 * Manual trigger for license expiry check (useful for testing)
 * Can be called via an admin endpoint
 */
export const manualExpiryCheck = async () => {
  try {
    const License = getLicenseModel();
    logger.info('Running manual license expiry check');

    const expiredLicenses = await License.findExpired();

    if (expiredLicenses.length === 0) {
      logger.info('No expired licenses found');
      return { message: 'No expired licenses to suspend' };
    }

    const suspensionPromises = expiredLicenses.map((license) =>
      license.suspend(`Auto-suspended: License expired on ${license.expiryDate.toISOString()}`)
    );

    const results = await Promise.all(suspensionPromises);

    const summary = {
      message: 'Expiry check completed',
      suspendedCount: results.length,
      licenses: results.map((lic) => ({
        id: lic.id,
        clientName: lic.clientName,
        domain: lic.domainName,
        expiryDate: lic.expiryDate,
      })),
    };

    logger.info('Manual expiry check completed', summary);
    return summary;
  } catch (error) {
    logger.error('Error in manual expiry check:', error.message);
    throw error;
  }
};

/**
 * Alternative: Check and suspend licenses with unpaid invoices
 * Can be integrated with your payment system
 */
export const checkUnpaidInvoices = async () => {
  try {
    const License = getLicenseModel();
    logger.info('Running unpaid invoice check');

    // Find all licenses with Unpaid invoiceStatus that are still Active
    const unpaidLicenses = await License.findAll({
      where: {
        invoiceStatus: 'Unpaid',
        status: 'Active',
        isDeleted: false,
      },
    });

    if (unpaidLicenses.length === 0) {
      logger.info('No licenses with unpaid invoices found');
      return { message: 'No licenses with unpaid invoices' };
    }

    const suspensionPromises = unpaidLicenses.map((license) =>
      license.suspend(`Auto-suspended: Invoice unpaid`)
    );

    const results = await Promise.all(suspensionPromises);

    const summary = {
      message: 'Unpaid invoice check completed',
      suspendedCount: results.length,
      licenses: results.map((lic) => ({
        id: lic.id,
        clientName: lic.clientName,
        domain: lic.domainName,
      })),
    };

    logger.info('Unpaid invoice check completed', summary);
    return summary;
  } catch (error) {
    logger.error('Error in unpaid invoice check:', error.message);
    throw error;
  }
};

export default setupExpiryCheckJob;
