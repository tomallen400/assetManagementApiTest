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
    const { email, password, clientName } = req.body;

    // Validate input
    if (!email || !password || !clientName) {
      logger.warn('Registration failed: Missing required fields');
      return res.status(400).json({ message: 'Email, password, and clientName are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      logger.warn('Registration failed: Email already in use', { email });
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Check if client name already exists
    const existingClient = await Client.findOne({ where: { name: clientName } });

    if (existingClient) {
      logger.warn('Registration failed: Client name already in use', { clientName });
      return res.status(400).json({ message: 'Client name already in use' });
    }

    // Create client
    const client = await Client.create({
      name: clientName,
    });

    // Create user
    const user = await User.create({
      email,
      password,
    });

    // Create admin role with full permissions
    await Role.create({
      name: 'Admin',
      userId: user.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'Edit',
      billing: 'Edit',
      delivery: 'Edit',
    });

    // Generate token
    const token = generateToken(user.id);

    logger.info('User registered successfully with new client', { userId: user.id, clientId: client.id });
    
    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
      },
      client: {
        id: client.id,
        name: client.name,
      },
    });
  } catch (error) {
    logger.error('Registration error', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Invite user
exports.inviteUser = async (req, res) => {
  try {
    const { email, clientId, roleName, catalogue, userAdministration, billing, delivery } = req.body;
    
    // Validate input
    if (!email || !clientId || !roleName) {
      logger.warn('Invite user failed: Missing required fields');
      return res.status(400).json({ message: 'Email, clientId, and roleName are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      logger.warn('Invite user failed: Email already in use', { email });
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Check if client exists
    const client = await Client.findByPk(clientId);

    if (!client) {
      logger.warn('Invite user failed: Client not found', { clientId });
      return res.status(400).json({ message: 'Client not found' });
    }

    // Check if the current user has permission to invite users
    const currentUserRole = await Role.findOne({
      where: {
        userId: req.userId,
        clientId,
      },
    });

    if (!currentUserRole || currentUserRole.userAdministration !== 'Edit') {
      logger.warn('Invite user failed: Insufficient permissions', { userId: req.userId, clientId });
      return res.status(403).json({ message: 'You do not have permission to invite users' });
    }

    // Generate a random password (this would be sent via email in a real app)
    const tempPassword = Math.random().toString(36).slice(-8);

    // Create user
    const user = await User.create({
      email,
      password: tempPassword,
    });

    // Create role
    await Role.create({
      name: roleName,
      userId: user.id,
      clientId,
      catalogue: catalogue || 'None',
      userAdministration: userAdministration || 'None',
      billing: billing || 'None',
      delivery: delivery || 'None',
    });

    logger.info('User invited successfully', { userId: user.id, clientId });
    
    return res.status(201).json({
      message: 'User invited successfully',
      user: {
        id: user.id,
        email: user.email,
      },
      tempPassword, // In a real app, this would be sent via email, not returned in the response
    });
  } catch (error) {
    logger.error('Invite user error', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
};

// Create role
exports.createRole = async (req, res) => {
  try {
    const { name, clientId, userId, catalogue, userAdministration, billing, delivery } = req.body;
    
    // Validate input
    if (!name || !clientId || !userId) {
      logger.warn('Create role failed: Missing required fields');
      return res.status(400).json({ message: 'Name, clientId, and userId are required' });
    }

    // Check if client exists
    const client = await Client.findByPk(clientId);

    if (!client) {
      logger.warn('Create role failed: Client not found', { clientId });
      return res.status(400).json({ message: 'Client not found' });
    }

    // Check if user exists
    const user = await User.findByPk(userId);

    if (!user) {
      logger.warn('Create role failed: User not found', { userId });
      return res.status(400).json({ message: 'User not found' });
    }

    // Check if the current user has permission to create roles
    const currentUserRole = await Role.findOne({
      where: {
        userId: req.userId,
        clientId,
      },
    });

    if (!currentUserRole || currentUserRole.userAdministration !== 'Edit') {
      logger.warn('Create role failed: Insufficient permissions', { userId: req.userId, clientId });
      return res.status(403).json({ message: 'You do not have permission to create roles' });
    }

    // Create role
    const role = await Role.create({
      name,
      userId,
      clientId,
      catalogue: catalogue || 'None',
      userAdministration: userAdministration || 'None',
      billing: billing || 'None',
      delivery: delivery || 'None',
    });

    logger.info('Role created successfully', { roleId: role.id, userId, clientId });
    
    return res.status(201).json(role);
  } catch (error) {
    logger.error('Create role error', { error: error.message });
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
