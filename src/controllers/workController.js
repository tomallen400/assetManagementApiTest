const { Work } = require('../models');

// Get all works
exports.getAllWorks = async (req, res) => {
  try {
    const works = await Work.findAll();
    return res.status(200).json(works);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get a single work by ID
exports.getWorkById = async (req, res) => {
  try {
    const work = await Work.findByPk(req.params.id);
    if (!work) {
      return res.status(404).json({ message: 'Work not found' });
    }
    return res.status(200).json(work);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Create a new work
exports.createWork = async (req, res) => {
  try {
    const work = await Work.create(req.body);
    return res.status(201).json(work);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Update a work
exports.updateWork = async (req, res) => {
  try {
    const [updated] = await Work.update(req.body, {
      where: { id: req.params.id },
    });
    if (updated) {
      const updatedWork = await Work.findByPk(req.params.id);
      return res.status(200).json(updatedWork);
    }
    return res.status(404).json({ message: 'Work not found' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Delete a work
exports.deleteWork = async (req, res) => {
  try {
    const deleted = await Work.destroy({
      where: { id: req.params.id },
    });
    if (deleted) {
      return res.status(204).send();
    }
    return res.status(404).json({ message: 'Work not found' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
