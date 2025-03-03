const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/me', authenticate, authController.getCurrentUser);
router.post('/invite', authenticate, authController.inviteUser);
router.post('/roles', authenticate, authController.createRole);
router.post('/finalize-registration', authController.finalizeRegistration);

module.exports = router;
