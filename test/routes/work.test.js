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
      composer: 'Ludwig van Beethoven',
      year: 1808,
      genre: 'Classical',
    };

    const res = await request(app)
      .post('/api/works')
      .send(workData);

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe(workData.title);
    expect(res.body.composer).toBe(workData.composer);
  });

  it('should get all works', async () => {
    await Work.create({
      title: 'Symphony No. 5',
      composer: 'Ludwig van Beethoven',
    });

    await Work.create({
      title: 'The Four Seasons',
      composer: 'Antonio Vivaldi',
    });

    const res = await request(app).get('/api/works');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2);
  });
});
