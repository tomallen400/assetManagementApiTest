const jwt = require('jsonwebtoken');
const { authenticate, authorizeWork, generateToken } = require('../../src/middleware/auth');
const { User, Role } = require('../../src/models');
const logger = require('../../src/utils/logger');

// Mock the models and logger
jest.mock('../../src/models', () => ({
  User: {
    findByPk: jest.fn(),
  },
  Role: {
    findOne: jest.fn(),
  },
}));

jest.mock('../../src/utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

// Mock jsonwebtoken
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn().mockReturnValue('mock-token'),
  verify: jest.fn(),
}));

describe('Authentication Middleware', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      header: jest.fn(),
      params: {},
      query: {},
      body: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    it('should return 401 if no token is provided', async () => {
      req.header.mockReturnValue(null);

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Authentication required' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 if token verification fails', async () => {
      req.header.mockReturnValue('Bearer token');
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Authentication failed' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 if user not found', async () => {
      req.header.mockReturnValue('Bearer token');
      jwt.verify.mockReturnValue({ id: 1 });
      User.findByPk.mockResolvedValue(null);

      await authenticate(req, res, next);

      expect(User.findByPk).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Authentication failed' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should call next if authentication is successful', async () => {
      const user = { id: 1, email: 'test@example.com' };
      req.header.mockReturnValue('Bearer token');
      jwt.verify.mockReturnValue({ id: 1 });
      User.findByPk.mockResolvedValue(user);

      await authenticate(req, res, next);

      expect(User.findByPk).toHaveBeenCalledWith(1);
      expect(req.user).toEqual(user);
      expect(req.userId).toBe(user.id);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('authorizeWork', () => {
    beforeEach(() => {
      req.userId = 1;
    });

    it('should return 400 if no client ID is provided', async () => {
      const middleware = authorizeWork('View');
      
      await middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Client ID is required' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 403 if no role is found', async () => {
      req.params.clientId = 1;
      Role.findOne.mockResolvedValue(null);
      
      const middleware = authorizeWork('View');
      
      await middleware(req, res, next);

      expect(Role.findOne).toHaveBeenCalledWith({
        where: {
          userId: 1,
          clientId: 1,
        },
      });
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: 'Access denied' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 403 if Edit permission is required but user has View permission', async () => {
      req.params.clientId = 1;
      Role.findOne.mockResolvedValue({ catalogue: 'View' });
      
      const middleware = authorizeWork('Edit');
      
      await middleware(req, res, next);

      expect(Role.findOne).toHaveBeenCalledWith({
        where: {
          userId: 1,
          clientId: 1,
        },
      });
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: 'Edit permission required' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 403 if View permission is required but user has None permission', async () => {
      req.params.clientId = 1;
      Role.findOne.mockResolvedValue({ catalogue: 'None' });
      
      const middleware = authorizeWork('View');
      
      await middleware(req, res, next);

      expect(Role.findOne).toHaveBeenCalledWith({
        where: {
          userId: 1,
          clientId: 1,
        },
      });
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: 'View permission required' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should call next if user has required permission', async () => {
      req.params.clientId = 1;
      const role = { catalogue: 'Edit' };
      Role.findOne.mockResolvedValue(role);
      
      const middleware = authorizeWork('Edit');
      
      await middleware(req, res, next);

      expect(Role.findOne).toHaveBeenCalledWith({
        where: {
          userId: 1,
          clientId: 1,
        },
      });
      expect(req.role).toEqual(role);
      expect(next).toHaveBeenCalled();
    });

    it('should handle errors and return status 500', async () => {
      req.params.clientId = 1;
      const error = new Error('Database error');
      Role.findOne.mockRejectedValue(error);
      
      const middleware = authorizeWork('View');
      
      await middleware(req, res, next);

      expect(Role.findOne).toHaveBeenCalledWith({
        where: {
          userId: 1,
          clientId: 1,
        },
      });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('generateToken', () => {
    it('should generate a token with the user ID', () => {
      const userId = 1;
      const token = generateToken(userId);

      expect(jwt.sign).toHaveBeenCalledWith(
        { id: userId },
        expect.any(String),
        { expiresIn: '24h' }
      );
      expect(token).toBe('mock-token');
    });
  });
});
