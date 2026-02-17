const { Work } = require('../models');
const logger = require('../utils/logger');

// Helper function to validate date format (YYYY-MM-DD)
const isValidDate = (dateString) => {
  if (!dateString) return true; // Allow null/undefined
  
  // Check if it's a valid date string in YYYY-MM-DD format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return false;
  }
  
  // Check if the date is actually valid
  const date = new Date(dateString);
  const timestamp = date.getTime();
  
  if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
    return false;
  }
  
  // Verify the date string matches the parsed date
  return dateString === date.toISOString().split('T')[0];
};

// Helper function to validate composer field
const isValidComposer = (composer) => {
  if (composer === null || composer === undefined) return true; // Allow null/undefined
  
  // Must be a string and not empty when provided
  return typeof composer === 'string' && composer.trim().length > 0;
};

// Get all works
exports.getAllWorks = async (req, res) => {
  try {
    // Get client ID from request
    const clientId = req.query.clientId || req.body.clientId;

    if (!clientId) {
      logger.warn('Getting all works failed: No client ID provided');
      return res.status(400).json({ message: 'Client ID is required' });
    }

    logger.info('Getting all works', { clientId });

    const works = await Work.findAll({
      where: { clientId },
    });

    logger.info('Retrieved all works', { count: works.length, clientId });
    return res.status(200).json(works);
  } catch (error) {
    logger.error('Error getting all works', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Get a single work by ID
exports.getWorkById = async (req, res) => {
  try {
    // Get client ID from request
    const clientId = req.query.clientId || req.body.clientId;

    if (!clientId) {
      logger.warn('Getting work by ID failed: No client ID provided');
      return res.status(400).json({ message: 'Client ID is required' });
    }

    logger.info('Getting work by ID', { id: req.params.id, clientId });

    const work = await Work.findOne({
      where: {
        id: req.params.id,
        clientId,
      },
    });

    if (!work) {
      logger.warn('Work not found', { id: req.params.id, clientId });
      return res.status(404).json({ message: 'Work not found' });
    }

    logger.info('Retrieved work by ID', { id: req.params.id, clientId });
    return res.status(200).json(work);
  } catch (error) {
    logger.error('Error getting work by ID', { id: req.params.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Create a new work
exports.createWork = async (req, res) => {
  try {
    // Get client ID from request
    const { clientId } = req.body;

    if (!clientId) {
      logger.warn('Creating work failed: No client ID provided');
      return res.status(400).json({ message: 'Client ID is required' });
    }

    logger.info('Creating new work', { data: req.body });

    // Extract and validate the new fields
    const { title, composer, originalReleaseDate } = req.body;

    // Validate required fields
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      logger.warn('Creating work failed: Invalid title');
      return res.status(400).json({ message: 'Title is required and must be a non-empty string' });
    }

    // Validate composer field
    if (composer !== undefined) {
      if (composer === null || composer === '') {
        logger.warn('Creating work failed: Invalid composer', { composer });
        return res.status(400).json({ message: 'Composer must be a non-empty string when provided' });
      }
      if (typeof composer !== 'string') {
        logger.warn('Creating work failed: Invalid composer type', { composer });
        return res.status(400).json({ message: 'Composer must be a string' });
      }
      if (composer.trim().length === 0) {
        logger.warn('Creating work failed: Invalid composer', { composer });
        return res.status(400).json({ message: 'Composer must be a non-empty string when provided' });
      }
      if (composer.length > 255) {
        logger.warn('Creating work failed: Composer too long', { composer });
        return res.status(400).json({ message: 'Composer must be between 1 and 255 characters' });
      }
    }

    // Validate originalReleaseDate field
    if (originalReleaseDate !== undefined && !isValidDate(originalReleaseDate)) {
      logger.warn('Creating work failed: Invalid originalReleaseDate', { originalReleaseDate });
      return res.status(400).json({ 
        message: 'Original release date must be in YYYY-MM-DD format when provided' 
      });
    }

    // Build the work data object
    const workData = {
      title: title.trim(),
      clientId,
    };

    // Add optional fields if provided and valid
    if (composer !== undefined && composer !== null) {
      workData.composer = composer.trim();
    }

    if (originalReleaseDate !== undefined && originalReleaseDate !== null) {
      workData.originalReleaseDate = originalReleaseDate;
    }

    const work = await Work.create(workData);

    logger.info('Created new work', {
      id: work.id, 
      clientId, 
      title: work.title,
      composer: work.composer, 
      originalReleaseDate: work.originalReleaseDate,
    });
    return res.status(201).json(work);
  } catch (error) {
    logger.error('Error creating work', { error: error.message });
    
    // Handle Sequelize validation errors
    if (error.name === 'SequelizeValidationError') {
      const validationErrors = error.errors.map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: validationErrors 
      });
    }
    
    return res.status(500).json({ error: error.message });
  }
};

// Update a work
exports.updateWork = async (req, res) => {
  try {
    // Get client ID from request
    const { clientId } = req.body;

    if (!clientId) {
      logger.warn('Updating work failed: No client ID provided');
      return res.status(400).json({ message: 'Client ID is required' });
    }

    logger.info('Updating work', { id: req.params.id, data: req.body, clientId });

    // Extract fields that can be updated
    const { title, composer, originalReleaseDate } = req.body;

    // Validate title if provided
    if (title !== undefined && (!title || typeof title !== 'string' || title.trim().length === 0)) {
      logger.warn('Updating work failed: Invalid title', { title });
      return res.status(400).json({ message: 'Title must be a non-empty string when provided' });
    }

    // Validate composer field if provided
    if (composer !== undefined && !isValidComposer(composer)) {
      logger.warn('Updating work failed: Invalid composer', { composer });
      return res.status(400).json({ message: 'Composer must be a non-empty string when provided' });
    }

    // Validate originalReleaseDate field if provided
    if (originalReleaseDate !== undefined && !isValidDate(originalReleaseDate)) {
      logger.warn('Updating work failed: Invalid originalReleaseDate', { originalReleaseDate });
      return res.status(400).json({ 
        message: 'Original release date must be in YYYY-MM-DD format when provided' 
      });
    }

    // Build the update data object with only provided fields
    const updateData = {};

    if (title !== undefined) {
      updateData.title = title.trim();
    }

    if (composer !== undefined) {
      // Allow setting to null to clear the field, but not empty strings
      updateData.composer = composer === null ? null : composer.trim();
    }

    if (originalReleaseDate !== undefined) {
      // Allow setting to null to clear the field
      updateData.originalReleaseDate = originalReleaseDate === null || originalReleaseDate === '' ? null : originalReleaseDate;
    }

    // Check if there are any fields to update
    if (Object.keys(updateData).length === 0) {
      logger.warn('Updating work failed: No valid fields to update');
      return res.status(400).json({ message: 'No valid fields provided for update' });
    }

    const [updated] = await Work.update(updateData, {
      where: {
        id: req.params.id,
        clientId,
      },
    });

    if (updated) {
      const updatedWork = await Work.findOne({
        where: {
          id: req.params.id,
          clientId,
        },
      });

      logger.info('Updated work', {
        id: req.params.id,
        clientId,
        updatedFields: Object.keys(updateData),
        title: updatedWork.title,
        composer: updatedWork.composer,
        originalReleaseDate: updatedWork.originalReleaseDate,
      });
      return res.status(200).json(updatedWork);
    }

    logger.warn('Work not found for update', { id: req.params.id, clientId });
    return res.status(404).json({ message: 'Work not found' });
  } catch (error) {
    logger.error('Error updating work', { id: req.params.id, error: error.message });
    
    // Handle Sequelize validation errors
    if (error.name === 'SequelizeValidationError') {
      const validationErrors = error.errors.map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: validationErrors 
      });
    }
    
    return res.status(500).json({ error: error.message });
  }
};

// Delete a work
exports.deleteWork = async (req, res) => {
  try {
    // Get client ID from request
    const clientId = req.query.clientId || req.body.clientId;

    if (!clientId) {
      logger.warn('Deleting work failed: No client ID provided');
      return res.status(400).json({ message: 'Client ID is required' });
    }

    logger.info('Deleting work', { id: req.params.id, clientId });

    const deleted = await Work.destroy({
      where: {
        id: req.params.id,
        clientId,
      },
    });

    if (deleted) {
      logger.info('Deleted work', { id: req.params.id, clientId });
      return res.status(204).send();
    }

    logger.warn('Work not found for deletion', { id: req.params.id, clientId });
    return res.status(404).json({ message: 'Work not found' });
  } catch (error) {
    logger.error('Error deleting work', { id: req.params.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }
};
