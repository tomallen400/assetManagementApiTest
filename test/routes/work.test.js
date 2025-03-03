const request = require('supertest');
const app = require('../../app');
const { Work, Client, User, Role } = require('../../src/models');
const sequelize = require('../../src/config/db');
const { generateToken } = require('../../src/middleware/auth');

describe('Work Routes', () => {
  let token;
  let client;
  let user;
  let role;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create a test client
    client = await Client.create({
      name: 'Test Client',
    });

    // Create a test user
    user = await User.create({
      email: 'test@example.com',
      password: 'password123',
    });

    // Create a role with Edit permission for Catalogue
    role = await Role.create({
      name: 'Admin',
      userId: user.id,
      clientId: client.id,
      catalogue: 'Edit',
      userAdministration: 'Edit',
      billing: 'Edit',
      delivery: 'Edit',
    });

    // Generate a token for the test user
    token = generateToken(user.id);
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
      clientId: client.id,
    };

    const res = await request(app)
      .post('/api/works')
      .set('Authorization', `Bearer ${token}`)
      .send(workData);

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe(workData.title);
    expect(res.body.clientId).toBe(client.id);
  });

  it('should get all works', async () => {
    await Work.create({
      title: 'Symphony No. 5',
      clientId: client.id,
    });

    await Work.create({
      title: 'The Four Seasons',
      clientId: client.id,
    });

    const res = await request(app)
      .get(`/api/works?clientId=${client.id}`)
      .set('Authorization', `Bearer ${token}`);
      
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it('should get a work by ID', async () => {
    // Create a work to retrieve
    const work = await Work.create({
      title: 'Symphony No. 5',
      clientId: client.id,
    });

    // Get the work by ID
    const res = await request(app)
      .get(`/api/works/${work.id}?clientId=${client.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send();

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(work.id);
    expect(res.body.title).toBe(work.title);
    expect(res.body.clientId).toBe(client.id);
  });

  it('should return 404 when getting a non-existent work', async () => {
    const res = await request(app)
      .get(`/api/works/9999?clientId=${client.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send();

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Work not found');
  });

  it('should update a work', async () => {
    // Create a work to update
    const work = await Work.create({
      title: 'Symphony No. 5',
      clientId: client.id,
    });

    // Update the work
    const updateData = {
      title: 'Updated Symphony No. 5',
      clientId: client.id,
    };

    const res = await request(app)
      .put(`/api/works/${work.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updateData);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(work.id);
    expect(res.body.title).toBe(updateData.title);
    expect(res.body.clientId).toBe(client.id);

    // Verify the work was updated in the database
    const updatedWork = await Work.findOne({
      where: {
        id: work.id,
        clientId: client.id,
      },
    });
    expect(updatedWork.title).toBe(updateData.title);
  });

  it('should return 404 when updating a non-existent work', async () => {
    const res = await request(app)
      .put('/api/works/9999')
      .set('Authorization', `Bearer ${token}`)
      .send({ 
        title: 'Updated Title',
        clientId: client.id,
      });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Work not found');
  });

  it('should delete a work', async () => {
    // Create a work to delete
    const work = await Work.create({
      title: 'Symphony No. 5',
      clientId: client.id,
    });

    // Delete the work
    const res = await request(app)
      .delete(`/api/works/${work.id}?clientId=${client.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send();

    expect(res.statusCode).toBe(204);

    // Verify the work was deleted from the database
    const deletedWork = await Work.findOne({
      where: {
        id: work.id,
        clientId: client.id,
      },
    });
    expect(deletedWork).toBeNull();
  });

  it('should return 404 when deleting a non-existent work', async () => {
    const res = await request(app)
      .delete(`/api/works/9999?clientId=${client.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send();

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Work not found');
  });
});
