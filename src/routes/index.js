const express = require('express');
const workRoutes = require('./workRoutes');
const authRoutes = require('./authRoutes');

const router = express.Router();

router.use('/works', workRoutes);
router.use('/auth', authRoutes);

module.exports = router;
