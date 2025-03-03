const express = require('express');
const { sequelize } = require('./src/models');
const routes = require('./src/routes');
const metricsMiddleware = require('./src/middleware/metrics');
const logger = require('./src/utils/logger');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./src/config/swagger');

// Load environment variables
require('dotenv').config();

const app = express();

// Middleware for parsing JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply metrics middleware
app.use(metricsMiddleware);

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// API routes
app.use('/api', routes);

// Basic route for testing
app.get('/', async (req, res) => {
  try {
    res.json({ message: 'Welcome to the Asset Management API' });
  } catch (error) {
    logger.error('Error in root route', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Run migrations
const { exec } = require('child_process');

// Run migrations
exec('npx sequelize-cli db:migrate', (error, stdout, stderr) => {
  if (error) {
    logger.error('Error running migrations:', error);
    return;
  }
  logger.info('Database migrations applied successfully');
  if (stdout) logger.debug('Migration output:', stdout);
  if (stderr) logger.warn('Migration warnings:', stderr);
});

module.exports = app;
