const request = require('supertest');
const jwt = require('jsonwebtoken');
const createApp = require('../../app/app');
const db = require('../../app/config/db');

describe('POST /api/login (integration)', () => {
  let app;
  let stdoutSpy;

  beforeEach(() => {
    stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    db.resetMockData();
    app = createApp();
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  test('returns 200 with JWT token and user profile for valid credentials', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'alice', password: 'alice123' });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Login successful');
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toEqual({
      id: 2,
      username: 'alice',
      email: 'alice@shopsec.local',
      role: 'customer'
    });

    const decoded = jwt.decode(res.body.token);
    expect(decoded.username).toBe('alice');
    expect(decoded.role).toBe('customer');
  });

  test('returns 400 when username or password is missing', async () => {
    const res = await request(app).post('/api/login').send({ username: 'alice' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/required/i);
  });

  test('returns 401 when user does not exist', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'ghost', password: 'password' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid credentials.');
  });

  test('returns 401 when password is incorrect', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'alice', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid credentials.');
  });
});
