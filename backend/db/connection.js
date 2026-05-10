import { Sequelize } from 'sequelize';
import logger from '../utils/logger.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { initLicenseModel } from '../models/License.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Initialize Sequelize with SQLite database
 * Database file stored locally: data/licensing.db
 */
let sequelize;

export const connectDB = async () => {
  try {
    // Create sequelize instance with SQLite
    sequelize = new Sequelize({
      dialect: 'sqlite',
      storage: path.join(__dirname, '../data/licensing.db'),
      logging: false, // Set to console.log for SQL debugging
      define: {
        timestamps: true,
        underscored: false, // Keep camelCase column names
      }
    });

    // Test connection
    await sequelize.authenticate();
    logger.info('✓ SQLite database connected successfully');

    // Initialize models BEFORE syncing
    initLicenseModel(sequelize);

    // Sync models with database
    await sequelize.sync({ alter: false });
    logger.info('✓ Database models synchronized');

    return sequelize;
  } catch (error) {
    logger.error('✗ Database connection failed:', error);
    process.exit(1);
  }
};

/**
 * Get the sequelize instance
 */
export const getSequelize = () => sequelize;

/**
 * Disconnect from database
 */
export const disconnectDB = async () => {
  try {
    if (sequelize) {
      await sequelize.close();
      logger.info('✓ Database disconnected');
    }
  } catch (error) {
    logger.error('✗ Database disconnection failed:', error.message);
  }
};

export default sequelize;
