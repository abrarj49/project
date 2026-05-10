import { DataTypes } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

let License;

/**
 * Initialize License Model
 * This function must be called after connectDB with the sequelize instance
 */
export const initLicenseModel = (sequelize) => {
  if (License) return License; // Already initialized

  License = sequelize.define('License', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    // Client identification
    clientName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [2, 255],
        notEmpty: true,
      },
    },

    // Domain where the license is deployed
    domainName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Unique license key (UUID)
    licenseKey: {
      type: DataTypes.STRING,
      defaultValue: () => uuidv4(),
      unique: true,
      allowNull: false,
    },

    // Platform type
    platform: {
      type: DataTypes.ENUM('MERN', 'WordPress', 'PHP'),
      allowNull: false,
    },

    // License status
    status: {
      type: DataTypes.ENUM('Active', 'Suspended'),
      defaultValue: 'Active',
      allowNull: false,
    },

    // Invoice payment status
    invoiceStatus: {
      type: DataTypes.ENUM('Paid', 'Unpaid'),
      defaultValue: 'Paid',
      allowNull: false,
    },

    // License expiry date (optional)
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Last time the license was verified
    lastChecked: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Last IP address that verified this license
    lastCheckedIp: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // Notes or reason for suspension
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '',
    },

    // Is license soft-deleted
    isDeleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  }, {
    timestamps: true, // Adds createdAt and updatedAt automatically
    indexes: [
      { fields: ['licenseKey'] },
      { fields: ['domainName', 'platform', 'isDeleted'] },
    ],
  });

  /**
   * Hook: Before save - auto-suspend on unpaid or expired
   */
  License.beforeSave((license) => {
    if (license.invoiceStatus === 'Unpaid' && license.status !== 'Suspended') {
      license.status = 'Suspended';
      license.notes = `Auto-suspended: Invoice unpaid on ${new Date().toISOString()}`;
    }

    if (license.expiryDate && license.expiryDate < new Date() && license.status !== 'Suspended') {
      license.status = 'Suspended';
      license.notes = `Auto-suspended: License expired on ${license.expiryDate.toISOString()}`;
    }
  });

  /**
   * Method to check if license is valid
   */
  License.prototype.isValid = function () {
    const isExpired = this.expiryDate && this.expiryDate < new Date();
    return (
      this.status === 'Active' &&
      this.invoiceStatus === 'Paid' &&
      !isExpired &&
      !this.isDeleted
    );
  };

  /**
   * Method to suspend the license
   */
  License.prototype.suspend = async function (reason = '') {
    this.status = 'Suspended';
    if (reason) {
      this.notes = reason;
    }
    return this.save();
  };

  /**
   * Method to resume the license
   */
  License.prototype.resume = async function (reason = '') {
    const isExpired = this.expiryDate && this.expiryDate < new Date();
    if (this.invoiceStatus === 'Paid' && !isExpired) {
      this.status = 'Active';
      if (reason) {
        this.notes = reason;
      }
      return this.save();
    }
    throw new Error('Cannot resume license: Invoice unpaid or license expired');
  };

  /**
   * Static method to find active licenses
   */
  License.findActive = async function () {
    return this.findAll({
      where: {
        status: 'Active',
        invoiceStatus: 'Paid',
        isDeleted: false,
      },
    });
  };

  /**
   * Static method to find suspended licenses
   */
  License.findSuspended = async function () {
    return this.findAll({
      where: {
        status: 'Suspended',
        isDeleted: false,
      },
    });
  };

  /**
   * Static method to find expired licenses
   */
  License.findExpired = async function () {
    const { Op } = await import('sequelize');
    return this.findAll({
      where: {
        expiryDate: { [Op.lt]: new Date() },
        status: 'Active',
        isDeleted: false,
      },
    });
  };

  return License;
};

/**
 * Get the initialized License model
 */
export const getLicenseModel = () => License;

export default License;
