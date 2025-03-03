const sequelize = require('../config/db');
const Work = require('./work');

const models = {
  Work,
};

module.exports = {
  sequelize,
  ...models,
};
