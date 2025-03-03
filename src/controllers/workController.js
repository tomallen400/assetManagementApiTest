const { Work } = require('../models');
const logger = require('../utils/logger');

// Get all works
exports.getAllWorks = async (req, res) => {
  try {
    logger.info('Getting all works');
    const works = await Work.findAll();
    logger.info('Retrieved all works', { count: works.length });
    return res.status(200).json(works);
  } catch (error) {
    logger.error('Error getting all works', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Get a single work by ID
exports.getWorkById = async (req, res) => {
  try {
    logger.info('Getting work by ID', { id: req.params.id });
    const work = await Work.findByPk(req.params.id);
    if (!work) {
      logger.warn('Work not found', { id: req.params.id });
      return res.status(404).json({ message: 'Work not found' });
    }
    logger.info('Retrieved work by ID', { id: req.params.id });
    return res.status(200).json(work);
  } catch (error) {
    logger.error('Error getting work by ID', { id: req.params.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Create a new work
exports.createWork = async (req, res) => {
  try {
    logger.info('Creating new work', { data: req.body });
    const work = await Work.create({
      title: req.body.title
    });
    logger.info('Created new work', { id: work.id });
    return res.status(201).json(work);
  } catch (error) {
    logger.error('Error creating work', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Update a work
exports.updateWork = async (req, res) => {
  try {
    logger.info('Updating work', { id: req.params.id, data: req.body });
    const [updated] = await Work.update({
      title: req.body.title
    }, {
      where: { id: req.params.id },
    });
    if (updated) {
      const updatedWork = await Work.findByPk(req.params.id);
      logger.info('Updated work', { id: req.params.id });
      return res.status(200).json(updatedWork);
    }
    logger.warn('Work not found for update', { id: req.params.id });
    return res.status(404).json({ message: 'Work not found' });
  } catch (error) {
    logger.error('Error updating work', { id: req.params.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Delete a work
exports.deleteWork = async (req, res) => {
  try {
    logger.info('Deleting work', { id: req.params.id });
    const deleted = await Work.destroy({
      where: { id: req.params.id },
    });
    if (deleted) {
      logger.info('Deleted work', { id: req.params.id });
      return res.status(204).send();
    }
    logger.warn('Work not found for deletion', { id: req.params.id });
    return res.status(404).json({ message: 'Work not found' });
  } catch (error) {
    logger.error('Error deleting work', { id: req.params.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }
};
