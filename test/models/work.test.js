const { Work } = require('../../src/models');
const sequelize = require('../../src/config/db');

describe('Work Model', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('should create a work', async () => {
    const workData = {
      title: 'Symphony No. 5',
    };

    const work = await Work.create(workData);
    expect(work.id).toBeDefined();
    expect(work.title).toBe(workData.title);
  });
});
