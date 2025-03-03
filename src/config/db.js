const { Sequelize } = require('sequelize');
const config = require('./database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Custom logger for Sequelize
const customLogger = (msg) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`[SEQUELIZE] ${new Date().toISOString()} - ${msg}`);
  }
};

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: customLogger,
  },
);

module.exports = sequelize;
