const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');
const logger = require('../utils/logger');

// JWT secret key (should be in environment variables in production)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = '24h'; // 24 hours
const INVITATION_TOKEN_EXPIRES_IN = '24h'; // 24 hours

// Generate JWT token
exports.generateToken = (userId) => {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Generate invitation token
exports.generateInvitationToken = (email) => {
  return jwt.sign({ email }, JWT_SECRET, { expiresIn: INVITATION_TOKEN_EXPIRES_IN });
};

// Verify invitation token
exports.verifyInvitationToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Authentication middleware
exports.authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      logger.warn('Authentication failed: No token provided');
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Find user
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      logger.warn('Authentication failed: User not found', { userId: decoded.id });
      return res.status(401).json({ message: 'Authentication failed' });
    }

    // Add user to request
    req.user = user;
    req.userId = user.id;
    
    next();
  } catch (error) {
    logger.error('Authentication error', { error: error.message });
    return res.status(401).json({ message: 'Authentication failed' });
  }
};

// Authorization middleware for Work routes
exports.authorizeWork = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      // Get client ID from request (assuming it's in the query or params)
      const clientId = req.params.clientId || req.query.clientId || req.body.clientId;
      
      if (!clientId) {
        logger.warn('Authorization failed: No client ID provided', { userId: req.userId });
        return res.status(400).json({ message: 'Client ID is required' });
      }

      // Find user's role for the specified client
      const role = await Role.findOne({
        where: {
          userId: req.userId,
          clientId: clientId,
        },
      });

      if (!role) {
        logger.warn('Authorization failed: No role found', { userId: req.userId, clientId });
        return res.status(403).json({ message: 'Access denied' });
      }

      // Check if user has required permission for Catalogue
      if (requiredPermission === 'Edit' && role.catalogue !== 'Edit') {
        logger.warn('Authorization failed: Edit permission required', { userId: req.userId, clientId, permission: role.catalogue });
        return res.status(403).json({ message: 'Edit permission required' });
      }

      if (requiredPermission === 'View' && role.catalogue === 'None') {
        logger.warn('Authorization failed: View permission required', { userId: req.userId, clientId, permission: role.catalogue });
        return res.status(403).json({ message: 'View permission required' });
      }

      // Add role to request
      req.role = role;
      
      next();
    } catch (error) {
      logger.error('Authorization error', { error: error.message });
      return res.status(500).json({ error: error.message });
    }
  };
};
