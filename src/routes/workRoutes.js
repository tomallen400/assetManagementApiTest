const express = require('express');
const workController = require('../controllers/workController');

const router = express.Router();

router.get('/', workController.getAllWorks);
router.get('/:id', workController.getWorkById);
router.post('/', workController.createWork);
router.put('/:id', workController.updateWork);
router.delete('/:id', workController.deleteWork);

module.exports = router;
