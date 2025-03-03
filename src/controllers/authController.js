const { User, Role, Client } = require('../models');
const { generateToken } = require('../middleware/auth');
const logger = require('../utils/logger');

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      logger.warn('Login failed: Missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ where: { email } });

    if (!user) {
      logger.warn('Login failed: User not found', { email });
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      logger.warn('Login failed: Invalid password', { email });
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user.id);

    // Get user roles with client information
    const roles = await Role.findAll({
      where: { userId: user.id },
      include: [{ model: Client }],
    });

    logger.info('User logged in successfully', { userId: user.id });
    
    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
      },
      roles,
    });
  } catch (error) {
    logger.error('Login error', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Register user
exports.register = async (req, res) => {
  try {
    const { email, password, clientId, roleName } = req.body;

    // Validate input
    if (!email || !password || !clientId || !roleName) {
      logger.warn('Registration failed: Missing required fields');
      return res.status(400).json({ message: 'Email, password, clientId, and roleName are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      logger.warn('Registration failed: Email already in use', { email });
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Check if client exists
    const client = await Client.findByPk(clientId);

    if (!client) {
      logger.warn('Registration failed: Client not found', { clientId });
      return res.status(400).json({ message: 'Client not found' });
    }

    // Create user
    const user = await User.create({
      email,
      password,
    });

    // Create role
    await Role.create({
      name: roleName,
      userId: user.id,
      clientId,
      catalogue: 'None',
      userAdministration: 'None',
      billing: 'None',
      delivery: 'None',
    });

    // Generate token
    const token = generateToken(user.id);

    logger.info('User registered successfully', { userId: user.id, clientId });
    
    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    logger.error('Registration error', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      logger.warn('Get current user failed: User not found', { userId: req.userId });
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user roles with client information
    const roles = await Role.findAll({
      where: { userId: user.id },
      include: [{ model: Client }],
    });

    logger.info('Current user retrieved successfully', { userId: user.id });
    
    return res.status(200).json({
      user,
      roles,
    });
  } catch (error) {
    logger.error('Get current user error', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};
