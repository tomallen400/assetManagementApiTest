const express = require('express');

const app = express();

// Middleware for parsing JSON bodies
app.use(express.json());

// Basic route for testing
app.get('/', async (req, res) => {
  try {
    res.json({ message: 'Welcome to the REST API' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = app;
