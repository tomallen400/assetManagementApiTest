const express = require('express');
const workRoutes = require('./workRoutes');

const router = express.Router();

router.use('/works', workRoutes);

module.exports = router;
