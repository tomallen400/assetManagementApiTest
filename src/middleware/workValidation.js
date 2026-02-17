const { body, validationResult } = require('express-validator');

// Validation rules for creating a work
const validateWorkCreate = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  
  body('artist')
    .notEmpty()
    .withMessage('Artist is required')
    .isLength({ min: 1, max: 255 })
    .withMessage('Artist must be between 1 and 255 characters'),
  
  body('composer')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ min: 1, max: 255 })
    .withMessage('Composer must be between 1 and 255 characters when provided'),
  
  body('originalReleaseDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Original release date must be a valid date')
    .custom((value) => {
      if (value && new Date(value) > new Date()) {
        throw new Error('Original release date cannot be in the future');
      }
      return true;
    }),
  
  body('genre')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Genre must be less than 100 characters'),
  
  body('duration')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Duration must be a positive integer'),
  
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters')
];

// Validation rules for updating a work
const validateWorkUpdate = [
  body('title')
    .optional()
    .isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  
  body('artist')
    .optional()
    .isLength({ min: 1, max: 255 })
    .withMessage('Artist must be between 1 and 255 characters'),
  
  body('composer')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ min: 1, max: 255 })
    .withMessage('Composer must be between 1 and 255 characters when provided'),
  
  body('originalReleaseDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Original release date must be a valid date')
    .custom((value) => {
      if (value && new Date(value) > new Date()) {
        throw new Error('Original release date cannot be in the future');
      }
      return true;
    }),
  
  body('genre')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Genre must be less than 100 characters'),
  
  body('duration')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Duration must be a positive integer'),
  
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters')
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

module.exports = {
  validateWorkCreate,
  validateWorkUpdate,
  handleValidationErrors
};