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

  it('should create a work with composer and originalReleaseDate', async () => {
    const workData = {
      title: 'Symphony No. 9',
      composer: 'Ludwig van Beethoven',
      originalReleaseDate: new Date('1824-05-07'),
    };

    const work = await Work.create(workData);
    expect(work.id).toBeDefined();
    expect(work.title).toBe(workData.title);
    expect(work.composer).toBe(workData.composer);
    expect(work.originalReleaseDate).toEqual(workData.originalReleaseDate);
  });

  it('should validate composer as string', async () => {
    const workData = {
      title: 'Test Work',
      composer: 123, // Invalid: should be string
    };

    await expect(Work.create(workData)).rejects.toThrow();
  });

  it('should validate originalReleaseDate as date', async () => {
    const workData = {
      title: 'Test Work',
      originalReleaseDate: 'invalid-date', // Invalid: should be valid date
    };

    await expect(Work.create(workData)).rejects.toThrow();
  });

  it('should reject future originalReleaseDate', async () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    const workData = {
      title: 'Test Work',
      originalReleaseDate: futureDate,
    };

    await expect(Work.create(workData)).rejects.toThrow();
  });

  it('should allow null values for composer and originalReleaseDate', async () => {
    const workData = {
      title: 'Test Work',
      composer: null,
      originalReleaseDate: null,
    };

    const work = await Work.create(workData);
    expect(work.composer).toBeNull();
    expect(work.originalReleaseDate).toBeNull();
  });
});
