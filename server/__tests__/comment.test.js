
const request = require('supertest');
const { app } = require('../../app');

const db = require('../../db/db-memory');
const Profile = require('../../models/Profile');

describe('Comments API - Test', () => {
  let profileId;
  let userId;
  let commentId;

  beforeAll(async () => {
    await db.connect();

    const profile = await Profile.create({
      name: 'Dhiemas - Test Profile',
      description: 'This is a test Dhiemas is profile',
      mbti: 'ENTJ',
      enneagram: '5w6',
      variant: 'sp/so', 
      image: 'https://placehold.co/200x200',
    });

    profileId = String(profile._id);
  });

  afterAll(async () => {
    await db.disconnect();
  });

  test('POST /api/users creates a user', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Test User' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('message');
    expect(res.body).toHaveProperty('user');

    userId = res.body.user._id;
    expect(userId).toBeTruthy();
  });

  test('POST /api/profile/:profileId/comments creates a comment', async () => {
    const res = await request(app)
      .post(`/api/profile/${profileId}/comments`)
      .send({
        userId,
        title: 'He is definitely an INTP',
        body: 'lorem ipsum dolor sit amet',
        votes: { mbti: 'INTP', enneagram: '5w6', zodiac: 'Cancer' },
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('message');
    expect(res.body).toHaveProperty('comment');

    commentId = res.body.comment._id;
    expect(commentId).toBeTruthy();
  });

  test('POST /api/comments/:commentId/like is idempotent', async () => {
    const res1 = await request(app)
      .post(`/api/comments/${commentId}/like`)
      .send({ userId });

    expect(res1.statusCode).toBe(200);
    expect(res1.body).toHaveProperty('comment');
    expect(res1.body.comment.likesCount).toBe(1);

    const res2 = await request(app)
      .post(`/api/comments/${commentId}/like`)
      .send({ userId });

    expect(res2.statusCode).toBe(200);
    expect(res2.body).toHaveProperty('comment');
    expect(res2.body.comment.likesCount).toBe(1);
  });

  test('POST /api/comments/:commentId/unlike is idempotent', async () => {
    const res1 = await request(app)
      .post(`/api/comments/${commentId}/unlike`)
      .send({ userId });

    expect(res1.statusCode).toBe(200);
    expect(res1.body).toHaveProperty('comment');
    expect(res1.body.comment.likesCount).toBe(0);

    const res2 = await request(app)
      .post(`/api/comments/${commentId}/unlike`)
      .send({ userId });

    expect(res2.statusCode).toBe(200);
    expect(res2.body).toHaveProperty('comment');
    expect(res2.body.comment.likesCount).toBe(0);
  });

  test('GET comments supports filter=mbti and sort=best', async () => {
    const resA = await request(app)
      .post(`/api/profile/${profileId}/comments`)
      .send({
        userId,
        title: 'Comment A',
        body: 'A',
        votes: { 
            mbti: 'ENTJ',
            enneagram: 'aw2',
            zodiac: 'Aries',
        },
      });

    const resB = await request(app)
      .post(`/api/profile/${profileId}/comments`)
      .send({
        userId,
        title: 'Comment B',
        body: 'B',
        votes: { 
            mbti: 'INTJ',
            enneagram: '4w5',
            zodiac: 'Leo',
        },
      });

    expect(resA.statusCode).toBe(201);
    expect(resB.statusCode).toBe(201);

    const idComment = resA.body.comment._id;

    await request(app)
      .post(`/api/comments/${idComment}/like`)
      .send({ userId });

    const resFilter = await request(app)
      .get(`/api/profile/${profileId}/comments?filter=mbti&sortBy=recent`);

    expect(resFilter.statusCode).toBe(200);
    expect(resFilter.body).toHaveProperty('comments');
    expect(Array.isArray(resFilter.body.comments)).toBe(true);

    for (const c of resFilter.body.comments) {
      expect(c.votes).toBeTruthy();
      expect(c.votes.mbti).toBeTruthy();
    }

    const resBest = await request(app)
      .get(`/api/profile/${profileId}/comments?filter=all&sortBy=best`);

    expect(resBest.statusCode).toBe(200);
    expect(resBest.body).toHaveProperty('comments');

    const list = resBest.body.comments;
    if (list.length >= 1) {
      expect(list[0].likesCount).toBeGreaterThanOrEqual(list[1].likesCount);
    }
  });
});
