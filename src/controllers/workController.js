const { Work } = require('../models');
const logger = require('../utils/logger');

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

    // Build the work data object
    const workData = {
      title,
      clientId,
    };

    // Add optional fields if provided
    if (composer !== undefined) {
      workData.composer = composer;
    }

    if (originalReleaseDate !== undefined) {
      workData.originalReleaseDate = originalReleaseDate;
    }

    const work = await Work.create(workData);

    logger.info('Created new work', {
      id: work.id, clientId, composer: work.composer, originalReleaseDate: work.originalReleaseDate,
    });
    return res.status(201).json(work);
  } catch (error) {
    logger.error('Error creating work', { error: error.message });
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

    // Build the update data object with only provided fields
    const updateData = {};

    if (title !== undefined) {
      updateData.title = title;
    }

    if (composer !== undefined) {
      updateData.composer = composer;
    }

    if (originalReleaseDate !== undefined) {
      updateData.originalReleaseDate = originalReleaseDate;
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
        composer: updatedWork.composer,
        originalReleaseDate: updatedWork.originalReleaseDate,
      });
      return res.status(200).json(updatedWork);
    }

    logger.warn('Work not found for update', { id: req.params.id, clientId });
    return res.status(404).json({ message: 'Work not found' });
  } catch (error) {
    logger.error('Error updating work', { id: req.params.id, error: error.message });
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
