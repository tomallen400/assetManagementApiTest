const express = require('express');
const { sequelize } = require('./src/models');
const routes = require('./src/routes');

const app = express();

// Middleware for parsing JSON bodies
app.use(express.json());

// API routes
app.use('/api', routes);

// Basic route for testing
app.get('/', async (req, res) => {
  try {
    res.json({ message: 'Welcome to the REST API' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sync database
sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database synchronized');
  })
  .catch((error) => {
    console.error('Error synchronizing database:', error);
  });

module.exports = app;
