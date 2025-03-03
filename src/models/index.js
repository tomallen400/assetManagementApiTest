const sequelize = require('../config/db');
const Work = require('./work');
const Client = require('./client');
const User = require('./user');
const Role = require('./role');

// Define associations
Client.hasMany(Work, { foreignKey: 'clientId' });
Work.belongsTo(Client, { foreignKey: 'clientId' });

Client.hasMany(Role, { foreignKey: 'clientId' });
Role.belongsTo(Client, { foreignKey: 'clientId' });

User.hasMany(Role, { foreignKey: 'userId' });
Role.belongsTo(User, { foreignKey: 'userId' });

const models = {
  Work,
  Client,
  User,
  Role,
};

module.exports = {
  sequelize,
  ...models,
};
