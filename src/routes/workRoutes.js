const express = require('express');
const workController = require('../controllers/workController');
const { authenticate, authorizeWork } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// GET routes (require View permission)
router.get('/', authorizeWork('View'), workController.getAllWorks);
router.get('/:id', authorizeWork('View'), workController.getWorkById);

// POST, PUT, DELETE routes (require Edit permission)
router.post('/', authorizeWork('Edit'), workController.createWork);
router.put('/:id', authorizeWork('Edit'), workController.updateWork);
router.delete('/:id', authorizeWork('Edit'), workController.deleteWork);

module.exports = router;
