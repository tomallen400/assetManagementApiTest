const { Work } = require('../../src/models');
const workController = require('../../src/controllers/workController');
const logger = require('../../src/utils/logger');

// Mock the logger to prevent console output during tests
jest.mock('../../src/utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
}));

// Mock the Work model
jest.mock('../../src/models', () => ({
  Work: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
}));

describe('Work Controller', () => {
  let req;
  let res;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock request and response objects
    req = {
      params: {},
      body: { clientId: 1 },
      query: { clientId: 1 },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn(),
    };
  });

  describe('getAllWorks', () => {
    it('should return all works with status 200', async () => {
      // Mock data
      const mockWorks = [
        { id: 1, title: 'Symphony No. 5', composer: 'Ludwig van Beethoven', originalReleaseDate: new Date('1808-12-22'), clientId: 1 },
        { id: 2, title: 'The Four Seasons', composer: 'Antonio Vivaldi', originalReleaseDate: new Date('1725-01-01'), clientId: 1 },
      ];

      // Setup mock
      Work.findAll.mockResolvedValue(mockWorks);

      // Call the controller
      await workController.getAllWorks(req, res);

      // Assertions
      expect(Work.findAll).toHaveBeenCalledWith({
        where: { clientId: 1 },
      });
      expect(logger.info).toHaveBeenCalledWith('Getting all works', { clientId: 1 });
      expect(logger.info).toHaveBeenCalledWith('Retrieved all works', { count: mockWorks.length, clientId: 1 });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockWorks);
    });

    it('should return 400 if no client ID is provided', async () => {
      // Setup request without clientId
      req.query = {};
      req.body = {};

      // Call the controller
      await workController.getAllWorks(req, res);

      // Assertions
      expect(Work.findAll).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith('Getting all works failed: No client ID provided');
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Client ID is required' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      const error = new Error('Database error');
      Work.findAll.mockRejectedValue(error);

      // Call the controller
      await workController.getAllWorks(req, res);

      // Assertions
      expect(Work.findAll).toHaveBeenCalledWith({
        where: { clientId: 1 },
      });
      expect(logger.error).toHaveBeenCalledWith('Error getting all works', { error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('getWorkById', () => {
    it('should return a work with status 200 when found', async () => {
      // Mock data
      const mockWork = { id: 1, title: 'Symphony No. 5', clientId: 1 };
      req.params.id = 1;

      // Setup mock
      Work.findOne.mockResolvedValue(mockWork);

      // Call the controller
      await workController.getWorkById(req, res);

      // Assertions
      expect(Work.findOne).toHaveBeenCalledWith({
        where: {
          id: req.params.id,
          clientId: 1,
        },
      });
      expect(logger.info).toHaveBeenCalledWith('Getting work by ID', { id: req.params.id, clientId: 1 });
      expect(logger.info).toHaveBeenCalledWith('Retrieved work by ID', { id: req.params.id, clientId: 1 });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockWork);
    });

    it('should return 400 if no client ID is provided', async () => {
      // Setup request without clientId
      req.query = {};
      req.body = {};
      req.params.id = 1;

      // Call the controller
      await workController.getWorkById(req, res);

      // Assertions
      expect(Work.findOne).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith('Getting work by ID failed: No client ID provided');
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Client ID is required' });
    });

    it('should return status 404 when work not found', async () => {
      // Setup mock to return null (work not found)
      req.params.id = 999;
      Work.findOne.mockResolvedValue(null);

      // Call the controller
      await workController.getWorkById(req, res);

      // Assertions
      expect(Work.findOne).toHaveBeenCalledWith({
        where: {
          id: req.params.id,
          clientId: 1,
        },
      });
      expect(logger.warn).toHaveBeenCalledWith('Work not found', { id: req.params.id, clientId: 1 });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Work not found' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.params.id = 1;
      const error = new Error('Database error');
      Work.findOne.mockRejectedValue(error);

      // Call the controller
      await workController.getWorkById(req, res);

      // Assertions
      expect(Work.findOne).toHaveBeenCalledWith({
        where: {
          id: req.params.id,
          clientId: 1,
        },
      });
      expect(logger.error).toHaveBeenCalledWith('Error getting work by ID', { id: req.params.id, error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('createWork', () => {
    it('should create a work and return status 201', async () => {
      // Mock data
      const mockWork = { 
        id: 1, 
        title: 'Symphony No. 5', 
        composer: 'Ludwig van Beethoven',
        originalReleaseDate: new Date('1808-12-22'),
        clientId: 1 
      };
      req.body = { 
        title: 'Symphony No. 5', 
        composer: 'Ludwig van Beethoven',
        originalReleaseDate: '1808-12-22',
        clientId: 1 
      };

      // Setup mock
      Work.create.mockResolvedValue(mockWork);

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).toHaveBeenCalledWith({
        title: req.body.title,
        composer: req.body.composer,
        originalReleaseDate: req.body.originalReleaseDate,
        clientId: req.body.clientId,
      });
      expect(logger.info).toHaveBeenCalledWith('Creating new work', { data: req.body });
      expect(logger.info).toHaveBeenCalledWith('Created new work', { id: mockWork.id, clientId: req.body.clientId });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockWork);
    });

    it('should create a work with only required fields', async () => {
      // Mock data
      const mockWork = { 
        id: 1, 
        title: 'Untitled Work', 
        composer: null,
        originalReleaseDate: null,
        clientId: 1 
      };
      req.body = { 
        title: 'Untitled Work', 
        clientId: 1 
      };

      // Setup mock
      Work.create.mockResolvedValue(mockWork);

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).toHaveBeenCalledWith({
        title: req.body.title,
        composer: undefined,
        originalReleaseDate: undefined,
        clientId: req.body.clientId,
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockWork);
    });

    it('should return 400 if no client ID is provided', async () => {
      // Setup request without clientId
      req.body = { title: 'Symphony No. 5' };

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith('Creating work failed: No client ID provided');
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Client ID is required' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.body = { 
        title: 'Symphony No. 5', 
        composer: 'Ludwig van Beethoven',
        originalReleaseDate: '1808-12-22',
        clientId: 1 
      };
      const error = new Error('Database error');
      Work.create.mockRejectedValue(error);

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).toHaveBeenCalledWith({
        title: req.body.title,
        composer: req.body.composer,
        originalReleaseDate: req.body.originalReleaseDate,
        clientId: req.body.clientId,
      });
      expect(logger.error).toHaveBeenCalledWith('Error creating work', { error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });

    it('should handle validation error for future originalReleaseDate', async () => {
      // Setup request with future date
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      req.body = { 
        title: 'Future Symphony', 
        composer: 'Future Composer',
        originalReleaseDate: futureDate.toISOString().split('T')[0],
        clientId: 1 
      };
      
      const validationError = new Error('Validation error: originalReleaseDate cannot be in the future');
      Work.create.mockRejectedValue(validationError);

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).toHaveBeenCalledWith({
        title: req.body.title,
        composer: req.body.composer,
        originalReleaseDate: req.body.originalReleaseDate,
        clientId: req.body.clientId,
      });
      expect(logger.error).toHaveBeenCalledWith('Error creating work', { error: validationError.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: validationError.message });
    });

    it('should handle validation error for invalid originalReleaseDate format', async () => {
      // Setup request with invalid date format
      req.body = { 
        title: 'Test Symphony', 
        composer: 'Test Composer',
        originalReleaseDate: 'invalid-date',
        clientId: 1 
      };
      
      const validationError = new Error('Validation error: originalReleaseDate must be a valid date');
      Work.create.mockRejectedValue(validationError);

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).toHaveBeenCalledWith({
        title: req.body.title,
        composer: req.body.composer,
        originalReleaseDate: req.body.originalReleaseDate,
        clientId: req.body.clientId,
      });
      expect(logger.error).toHaveBeenCalledWith('Error creating work', { error: validationError.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: validationError.message });
    });
  });

  describe('updateWork', () => {
    it('should update a work and return status 200 when found', async () => {
      // Mock data
      const mockUpdatedWork = { id: 1, title: 'Updated Symphony', clientId: 1 };
      req.params.id = 1;
      req.body = { title: 'Updated Symphony', clientId: 1 };

      // Setup mocks
      Work.update.mockResolvedValue([1]); // 1 row updated
      Work.findOne.mockResolvedValue(mockUpdatedWork);

      // Call the controller
      await workController.updateWork(req, res);

      // Assertions
      expect(Work.update).toHaveBeenCalledWith(
        { title: req.body.title },
        { where: { id: req.params.id, clientId: req.body.clientId } }
      );
      expect(Work.findOne).toHaveBeenCalledWith({
        where: {
          id: req.params.id,
          clientId: req.body.clientId,
        },
      });
      expect(logger.info).toHaveBeenCalledWith('Updating work', { id: req.params.id, data: req.body, clientId: req.body.clientId });
      expect(logger.info).toHaveBeenCalledWith('Updated work', { id: req.params.id, clientId: req.body.clientId });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockUpdatedWork);
    });

    it('should return 400 if no client ID is provided', async () => {
      // Setup request without clientId
      req.params.id = 1;
      req.body = { title: 'Updated Symphony' };

      // Call the controller
      await workController.updateWork(req, res);

      // Assertions
      expect(Work.update).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith('Updating work failed: No client ID provided');
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Client ID is required' });
    });

    it('should return status 404 when work not found', async () => {
      // Setup mock to return 0 (no rows updated)
      req.params.id = 999;
      req.body = { title: 'Updated Symphony', clientId: 1 };
      Work.update.mockResolvedValue([0]); // 0 rows updated

      // Call the controller
      await workController.updateWork(req, res);

      // Assertions
      expect(Work.update).toHaveBeenCalledWith(
        { title: req.body.title },
        { where: { id: req.params.id, clientId: req.body.clientId } }
      );
      expect(logger.warn).toHaveBeenCalledWith('Work not found for update', { id: req.params.id, clientId: req.body.clientId });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Work not found' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.params.id = 1;
      req.body = { title: 'Updated Symphony', clientId: 1 };
      const error = new Error('Database error');
      Work.update.mockRejectedValue(error);

      // Call the controller
      await workController.updateWork(req, res);

      // Assertions
      expect(Work.update).toHaveBeenCalledWith(
        { title: req.body.title },
        { where: { id: req.params.id, clientId: req.body.clientId } }
      );
      expect(logger.error).toHaveBeenCalledWith('Error updating work', { id: req.params.id, error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('deleteWork', () => {
    it('should delete a work and return status 204 when found', async () => {
      // Setup mock
      req.params.id = 1;
      req.query.clientId = 1;
      Work.destroy.mockResolvedValue(1); // 1 row deleted

      // Call the controller
      await workController.deleteWork(req, res);

      // Assertions
      expect(Work.destroy).toHaveBeenCalledWith({
        where: {
          id: req.params.id,
          clientId: req.query.clientId,
        },
      });
      expect(logger.info).toHaveBeenCalledWith('Deleting work', { id: req.params.id, clientId: req.query.clientId });
      expect(logger.info).toHaveBeenCalledWith('Deleted work', { id: req.params.id, clientId: req.query.clientId });
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return 400 if no client ID is provided', async () => {
      // Setup request without clientId
      req.params.id = 1;
      req.query = {};
      req.body = {};

      // Call the controller
      await workController.deleteWork(req, res);

      // Assertions
      expect(Work.destroy).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith('Deleting work failed: No client ID provided');
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Client ID is required' });
    });

    it('should return status 404 when work not found', async () => {
      // Setup mock to return 0 (no rows deleted)
      req.params.id = 999;
      req.query.clientId = 1;
      Work.destroy.mockResolvedValue(0); // 0 rows deleted

      // Call the controller
      await workController.deleteWork(req, res);

      // Assertions
      expect(Work.destroy).toHaveBeenCalledWith({
        where: {
          id: req.params.id,
          clientId: req.query.clientId,
        },
      });
      expect(logger.warn).toHaveBeenCalledWith('Work not found for deletion', { id: req.params.id, clientId: req.query.clientId });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Work not found' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.params.id = 1;
      req.query.clientId = 1;
      const error = new Error('Database error');
      Work.destroy.mockRejectedValue(error);

      // Call the controller
      await workController.deleteWork(req, res);

      // Assertions
      expect(Work.destroy).toHaveBeenCalledWith({
        where: {
          id: req.params.id,
          clientId: req.query.clientId,
        },
      });
      expect(logger.error).toHaveBeenCalledWith('Error deleting work', { id: req.params.id, error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });
});
