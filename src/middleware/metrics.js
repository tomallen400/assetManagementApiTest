const logger = require('../utils/logger');

/**
 * Middleware to log metrics for each API request
 */
const metricsMiddleware = (req, res, next) => {
  // Record start time
  const startTime = Date.now();

  // Store original end method
  const originalEnd = res.end;

  // Override end method
  res.end = function (...args) {
    // Calculate response time
    const responseTime = Date.now() - startTime;

    // Log metrics
    logger.info('API Request', {
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      timestamp: new Date().toISOString(),
    });

    // Call original end method
    return originalEnd.apply(this, args);
  };

  next();
};

module.exports = metricsMiddleware;
