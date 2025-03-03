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
}, {
  tableName: 'works',
  timestamps: true, // Adds createdAt and updatedAt
});

module.exports = Work;
