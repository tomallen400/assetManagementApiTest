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
      composer: 'Ludwig van Beethoven',
      year: 1808,
      genre: 'Classical',
      duration: 1800, // 30 minutes in seconds
      publisher: 'Breitkopf & Härtel',
      catalogNumber: 'Op. 67',
      instrumentation: 'Orchestra',
    };

    const work = await Work.create(workData);
    expect(work.id).toBeDefined();
    expect(work.title).toBe(workData.title);
    expect(work.composer).toBe(workData.composer);
  });
});
