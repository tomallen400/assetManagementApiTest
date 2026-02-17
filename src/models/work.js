const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Work = sequelize.define('Work', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: true, // Allow null initially for existing records
  },
  composer: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: {
        args: [1, 255],
        msg: 'Composer name must be between 1 and 255 characters',
      },
      notEmpty: {
        args: true,
        msg: 'Composer name cannot be empty if provided',
      },
    },
  },
  originalReleaseDate: {
    type: DataTypes.DATEONLY, // DATEONLY for date without time
    allowNull: true,
    validate: {
      isDate: {
        args: true,
        msg: 'Original release date must be a valid date',
      },
      isBefore: {
        args: new Date().toISOString().split('T')[0], // Current date
        msg: 'Original release date cannot be in the future',
      },
    },
  },
}, {
  tableName: 'works',
  timestamps: true, // Adds createdAt and updatedAt
});

module.exports = Work;
