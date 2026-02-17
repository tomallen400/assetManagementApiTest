/**
 * Validation middleware for request validation
 */

/**
 * Validates work creation/update request body
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const validateWorkRequest = (req, res, next) => {
  const { title, clientId, composer, originalReleaseDate } = req.body;
  const errors = [];

  // Validate title (required for POST, optional for PUT)
  if (req.method === 'POST' && (!title || typeof title !== 'string' || title.trim().length === 0)) {
    errors.push({
      field: 'title',
      message: 'Title is required and must be a non-empty string'
    });
  } else if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
    errors.push({
      field: 'title',
      message: 'Title must be a non-empty string'
    });
  }

  // Validate clientId (required for POST, optional for PUT)
  if (req.method === 'POST' && (!clientId || !Number.isInteger(clientId) || clientId <= 0)) {
    errors.push({
      field: 'clientId',
      message: 'ClientId is required and must be a positive integer'
    });
  } else if (clientId !== undefined && (!Number.isInteger(clientId) || clientId <= 0)) {
    errors.push({
      field: 'clientId',
      message: 'ClientId must be a positive integer'
    });
  }

  // Validate composer (optional)
  if (composer !== undefined) {
    if (typeof composer !== 'string') {
      errors.push({
        field: 'composer',
        message: 'Composer must be a string'
      });
    } else if (composer.trim().length === 0) {
      errors.push({
        field: 'composer',
        message: 'Composer cannot be empty'
      });
    } else if (composer.length > 255) {
      errors.push({
        field: 'composer',
        message: 'Composer must be between 1 and 255 characters'
      });
    }
  }

  // Validate originalReleaseDate (optional)
  if (originalReleaseDate !== undefined) {
    if (typeof originalReleaseDate !== 'string') {
      errors.push({
        field: 'originalReleaseDate',
        message: 'Original release date must be a string'
      });
    } else {
      // Validate date format (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(originalReleaseDate)) {
        errors.push({
          field: 'originalReleaseDate',
          message: 'Original release date must be in YYYY-MM-DD format'
        });
      } else {
        // Validate that it's a valid date
        const date = new Date(originalReleaseDate);
        const [year, month, day] = originalReleaseDate.split('-').map(Number);
        
        if (isNaN(date.getTime()) || 
            date.getFullYear() !== year || 
            date.getMonth() !== month - 1 || 
            date.getDate() !== day) {
          errors.push({
            field: 'originalReleaseDate',
            message: 'Original release date must be a valid date'
          });
        } else {
          // Check if date is in the future
          const today = new Date();
          today.setHours(0, 0, 0, 0); // Reset time to start of day for comparison
          if (date > today) {
            errors.push({
              field: 'originalReleaseDate',
              message: 'Original release date cannot be in the future'
            });
          }
        }
      }
    }
  }

  // If there are validation errors, return them
  if (errors.length > 0) {
    // If there's only one error, return it directly in the message
    if (errors.length === 1) {
      return res.status(400).json({
        message: errors[0].message,
        errors
      });
    }
    // If there are multiple errors, return generic message with errors array
    return res.status(400).json({
      message: 'Validation failed',
      errors
    });
  }

  next();
};

/**
 * Validates work query parameters
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const validateWorkQuery = (req, res, next) => {
  const { clientId } = req.query;
  const errors = [];

  // Validate clientId (required for GET requests)
  if (!clientId) {
    errors.push({
      field: 'clientId',
      message: 'ClientId query parameter is required'
    });
  } else {
    const clientIdNum = parseInt(clientId, 10);
    if (isNaN(clientIdNum) || clientIdNum <= 0) {
      errors.push({
        field: 'clientId',
        message: 'ClientId must be a positive integer'
      });
    }
  }

  // If there are validation errors, return them
  if (errors.length > 0) {
    // If there's only one error, return it directly in the message
    if (errors.length === 1) {
      return res.status(400).json({
        message: errors[0].message,
        errors
      });
    }
    // If there are multiple errors, return generic message with errors array
    return res.status(400).json({
      message: 'Validation failed',
      errors
    });
  }

  next();
};

/**
 * Validates work ID parameter
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const validateWorkId = (req, res, next) => {
  const { id } = req.params;
  const errors = [];

  // Validate work ID
  const workId = parseInt(id, 10);
  if (isNaN(workId) || workId <= 0) {
    errors.push({
      field: 'id',
      message: 'Work ID must be a positive integer'
    });
  }

  // If there are validation errors, return them
  if (errors.length > 0) {
    // If there's only one error, return it directly in the message
    if (errors.length === 1) {
      return res.status(400).json({
        message: errors[0].message,
        errors
      });
    }
    // If there are multiple errors, return generic message with errors array
    return res.status(400).json({
      message: 'Validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validateWorkRequest,
  validateWorkQuery,
  validateWorkId
};