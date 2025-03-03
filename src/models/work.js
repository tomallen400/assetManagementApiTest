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
}, {
  tableName: 'works',
  timestamps: true, // Adds createdAt and updatedAt
});

module.exports = Work;
