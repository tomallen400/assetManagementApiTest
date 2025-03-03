const express = require('express');
const { sequelize } = require('./src/models');
const routes = require('./src/routes');
const metricsMiddleware = require('./src/middleware/metrics');
const logger = require('./src/utils/logger');

const app = express();

// Middleware for parsing JSON bodies
app.use(express.json());

// Apply metrics middleware
app.use(metricsMiddleware);

// API routes
app.use('/api', routes);

// Basic route for testing
app.get('/', async (req, res) => {
  try {
    res.json({ message: 'Welcome to the REST API' });
  } catch (error) {
    logger.error('Error in root route', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Sync database
sequelize.sync({ alter: true })
  .then(() => {
    logger.info('Database synchronized');
  })
  .catch((error) => {
    logger.error('Error synchronizing database:', error);
  });

module.exports = app;
