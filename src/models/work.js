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
      len: [1, 255], // Must be between 1 and 255 characters if provided
    },
  },
  originalReleaseDate: {
    type: DataTypes.DATE,
    allowNull: true,
    validate: {
      isDate: true, // Validates that the value is a valid date
      isBefore: new Date().toISOString(), // Cannot be in the future
    },
  },
}, {
  tableName: 'works',
  timestamps: true, // Adds createdAt and updatedAt
});

module.exports = Work;
