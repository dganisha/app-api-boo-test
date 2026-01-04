const request = require('supertest');
const { app } = require('../../app');

const db = require('../../db/db-memory');
const { seedProfiles } = require('../../db/seed-profile'); 
const Profile = require('../../models/Profile');

describe('Profiles - Test)', () => {
  beforeAll(async () => {
    await db.connect();
    await seedProfiles();
  });

  afterAll(async () => {
    await db.disconnect();
  });

  test('POST /profiles creates a profile', async () => {
    const res = await request(app)
      .post('/profiles')
      .send({
        name: 'Test Profile',
        description: 'Hello',
        mbti: 'INTJ',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('profile');
    expect(res.body.profile).toHaveProperty('_id');
    expect(res.body.profile.name).toBe('Test Profile');
  });


  test('GET /profiles/:id renders profile page (HTML)', async () => {
    const p = await Profile.create({
      name: 'Render Target',
      description: 'To be rendered',
      image: 'https://placehold.co/200x200',
    });

    const res = await request(app).get(`/profiles/${p._id}`);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    //check content HTML containts profile name
    expect(res.text).toContain('Render Target');
  });

});