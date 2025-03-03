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
  composer: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  genre: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  duration: {
    type: DataTypes.INTEGER, // Duration in seconds
    allowNull: true,
  },
  publisher: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  catalogNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  instrumentation: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'works',
  timestamps: true, // Adds createdAt and updatedAt
});

module.exports = Work;
