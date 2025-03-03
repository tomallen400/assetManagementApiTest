const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Role = sequelize.define('Role', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  catalogue: {
    type: DataTypes.ENUM('Edit', 'View', 'None'),
    defaultValue: 'None',
  },
  userAdministration: {
    type: DataTypes.ENUM('Edit', 'View', 'None'),
    defaultValue: 'None',
  },
  billing: {
    type: DataTypes.ENUM('Edit', 'View', 'None'),
    defaultValue: 'None',
  },
  delivery: {
    type: DataTypes.ENUM('Edit', 'View', 'None'),
    defaultValue: 'None',
  },
}, {
  tableName: 'roles',
  timestamps: true,
});

module.exports = Role;
