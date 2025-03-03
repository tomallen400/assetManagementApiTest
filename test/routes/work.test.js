const request = require('supertest');
const app = require('../../app');
const { Work } = require('../../src/models');
const sequelize = require('../../src/config/db');

describe('Work Routes', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await Work.destroy({ where: {} });
  });

  it('should create a new work', async () => {
    const workData = {
      title: 'Symphony No. 5',
    };

    const res = await request(app)
      .post('/api/works')
      .send(workData);

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe(workData.title);
  });

  it('should get all works', async () => {
    await Work.create({
      title: 'Symphony No. 5',
    });

    await Work.create({
      title: 'The Four Seasons',
    });

    const res = await request(app).get('/api/works');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it('should get a work by ID', async () => {
    // Create a work to retrieve
    const work = await Work.create({
      title: 'Symphony No. 5',
    });

    // Get the work by ID
    const res = await request(app)
      .get(`/api/works/${work.id}`)
      .send();

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(work.id);
    expect(res.body.title).toBe(work.title);
  });

  it('should return 404 when getting a non-existent work', async () => {
    const res = await request(app)
      .get('/api/works/9999')
      .send();

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Work not found');
  });

  it('should update a work', async () => {
    // Create a work to update
    const work = await Work.create({
      title: 'Symphony No. 5',
    });

    // Update the work
    const updateData = {
      title: 'Updated Symphony No. 5',
    };

    const res = await request(app)
      .put(`/api/works/${work.id}`)
      .send(updateData);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(work.id);
    expect(res.body.title).toBe(updateData.title);

    // Verify the work was updated in the database
    const updatedWork = await Work.findByPk(work.id);
    expect(updatedWork.title).toBe(updateData.title);
  });

  it('should return 404 when updating a non-existent work', async () => {
    const res = await request(app)
      .put('/api/works/9999')
      .send({ title: 'Updated Title' });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Work not found');
  });

  it('should delete a work', async () => {
    // Create a work to delete
    const work = await Work.create({
      title: 'Symphony No. 5',
    });

    // Delete the work
    const res = await request(app)
      .delete(`/api/works/${work.id}`)
      .send();

    expect(res.statusCode).toBe(204);

    // Verify the work was deleted from the database
    const deletedWork = await Work.findByPk(work.id);
    expect(deletedWork).toBeNull();
  });

  it('should return 404 when deleting a non-existent work', async () => {
    const res = await request(app)
      .delete('/api/works/9999')
      .send();

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Work not found');
  });
});
