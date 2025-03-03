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
    findByPk: jest.fn(),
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
      body: {},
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
        { id: 1, title: 'Symphony No. 5' },
        { id: 2, title: 'The Four Seasons' },
      ];

      // Setup mock
      Work.findAll.mockResolvedValue(mockWorks);

      // Call the controller
      await workController.getAllWorks(req, res);

      // Assertions
      expect(Work.findAll).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith('Getting all works');
      expect(logger.info).toHaveBeenCalledWith('Retrieved all works', { count: mockWorks.length });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockWorks);
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      const error = new Error('Database error');
      Work.findAll.mockRejectedValue(error);

      // Call the controller
      await workController.getAllWorks(req, res);

      // Assertions
      expect(Work.findAll).toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledWith('Error getting all works', { error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('getWorkById', () => {
    it('should return a work with status 200 when found', async () => {
      // Mock data
      const mockWork = { id: 1, title: 'Symphony No. 5' };
      req.params.id = 1;

      // Setup mock
      Work.findByPk.mockResolvedValue(mockWork);

      // Call the controller
      await workController.getWorkById(req, res);

      // Assertions
      expect(Work.findByPk).toHaveBeenCalledWith(req.params.id);
      expect(logger.info).toHaveBeenCalledWith('Getting work by ID', { id: req.params.id });
      expect(logger.info).toHaveBeenCalledWith('Retrieved work by ID', { id: req.params.id });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockWork);
    });

    it('should return status 404 when work not found', async () => {
      // Setup mock to return null (work not found)
      req.params.id = 999;
      Work.findByPk.mockResolvedValue(null);

      // Call the controller
      await workController.getWorkById(req, res);

      // Assertions
      expect(Work.findByPk).toHaveBeenCalledWith(req.params.id);
      expect(logger.warn).toHaveBeenCalledWith('Work not found', { id: req.params.id });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Work not found' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.params.id = 1;
      const error = new Error('Database error');
      Work.findByPk.mockRejectedValue(error);

      // Call the controller
      await workController.getWorkById(req, res);

      // Assertions
      expect(Work.findByPk).toHaveBeenCalledWith(req.params.id);
      expect(logger.error).toHaveBeenCalledWith('Error getting work by ID', { id: req.params.id, error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('createWork', () => {
    it('should create a work and return status 201', async () => {
      // Mock data
      const mockWork = { id: 1, title: 'Symphony No. 5' };
      req.body = { title: 'Symphony No. 5' };

      // Setup mock
      Work.create.mockResolvedValue(mockWork);

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).toHaveBeenCalledWith({ title: req.body.title });
      expect(logger.info).toHaveBeenCalledWith('Creating new work', { data: req.body });
      expect(logger.info).toHaveBeenCalledWith('Created new work', { id: mockWork.id });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockWork);
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.body = { title: 'Symphony No. 5' };
      const error = new Error('Database error');
      Work.create.mockRejectedValue(error);

      // Call the controller
      await workController.createWork(req, res);

      // Assertions
      expect(Work.create).toHaveBeenCalledWith({ title: req.body.title });
      expect(logger.error).toHaveBeenCalledWith('Error creating work', { error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('updateWork', () => {
    it('should update a work and return status 200 when found', async () => {
      // Mock data
      const mockUpdatedWork = { id: 1, title: 'Updated Symphony' };
      req.params.id = 1;
      req.body = { title: 'Updated Symphony' };

      // Setup mocks
      Work.update.mockResolvedValue([1]); // 1 row updated
      Work.findByPk.mockResolvedValue(mockUpdatedWork);

      // Call the controller
      await workController.updateWork(req, res);

      // Assertions
      expect(Work.update).toHaveBeenCalledWith({ title: req.body.title }, { where: { id: req.params.id } });
      expect(Work.findByPk).toHaveBeenCalledWith(req.params.id);
      expect(logger.info).toHaveBeenCalledWith('Updating work', { id: req.params.id, data: req.body });
      expect(logger.info).toHaveBeenCalledWith('Updated work', { id: req.params.id });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockUpdatedWork);
    });

    it('should return status 404 when work not found', async () => {
      // Setup mock to return 0 (no rows updated)
      req.params.id = 999;
      req.body = { title: 'Updated Symphony' };
      Work.update.mockResolvedValue([0]); // 0 rows updated

      // Call the controller
      await workController.updateWork(req, res);

      // Assertions
      expect(Work.update).toHaveBeenCalledWith({ title: req.body.title }, { where: { id: req.params.id } });
      expect(logger.warn).toHaveBeenCalledWith('Work not found for update', { id: req.params.id });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Work not found' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.params.id = 1;
      req.body = { title: 'Updated Symphony' };
      const error = new Error('Database error');
      Work.update.mockRejectedValue(error);

      // Call the controller
      await workController.updateWork(req, res);

      // Assertions
      expect(Work.update).toHaveBeenCalledWith({ title: req.body.title }, { where: { id: req.params.id } });
      expect(logger.error).toHaveBeenCalledWith('Error updating work', { id: req.params.id, error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });

  describe('deleteWork', () => {
    it('should delete a work and return status 204 when found', async () => {
      // Setup mock
      req.params.id = 1;
      Work.destroy.mockResolvedValue(1); // 1 row deleted

      // Call the controller
      await workController.deleteWork(req, res);

      // Assertions
      expect(Work.destroy).toHaveBeenCalledWith({ where: { id: req.params.id } });
      expect(logger.info).toHaveBeenCalledWith('Deleting work', { id: req.params.id });
      expect(logger.info).toHaveBeenCalledWith('Deleted work', { id: req.params.id });
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return status 404 when work not found', async () => {
      // Setup mock to return 0 (no rows deleted)
      req.params.id = 999;
      Work.destroy.mockResolvedValue(0); // 0 rows deleted

      // Call the controller
      await workController.deleteWork(req, res);

      // Assertions
      expect(Work.destroy).toHaveBeenCalledWith({ where: { id: req.params.id } });
      expect(logger.warn).toHaveBeenCalledWith('Work not found for deletion', { id: req.params.id });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Work not found' });
    });

    it('should handle errors and return status 500', async () => {
      // Setup mock to throw an error
      req.params.id = 1;
      const error = new Error('Database error');
      Work.destroy.mockRejectedValue(error);

      // Call the controller
      await workController.deleteWork(req, res);

      // Assertions
      expect(Work.destroy).toHaveBeenCalledWith({ where: { id: req.params.id } });
      expect(logger.error).toHaveBeenCalledWith('Error deleting work', { id: req.params.id, error: error.message });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: error.message });
    });
  });
});
