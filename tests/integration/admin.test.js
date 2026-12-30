const request = require('supertest');
const createApp = require('../../app/app');
const db = require('../../app/config/db');

describe('GET /api/admin/users (integration)', () => {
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

  test('returns user list without auth token (VULN-5 Broken Access Control)', async () => {
    const res = await request(app).get('/api/admin/users');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(3);
    expect(Array.isArray(res.body.users)).toBe(true);
    expect(res.body.users.map((u) => u.username)).toEqual(['admin', 'alice', 'bob']);
    res.body.users.forEach((user) => {
      expect(user.password_hash).toBeUndefined();
    });
  });

  test('returns 500 and emits ERROR log when database layer throws', async () => {
    let isolatedApp;
    jest.isolateModules(() => {
      const isolatedDb = require('../../app/config/db');
      jest.spyOn(isolatedDb, 'listUsers').mockRejectedValueOnce(new Error('DB failure'));
      const createIsolatedApp = require('../../app/app');
      isolatedApp = createIsolatedApp();
    });

    const res = await request(isolatedApp).get('/api/admin/users');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Internal server error' });

    const loggedLines = stdoutSpy.mock.calls.map((c) => JSON.parse(c[0].trim()));
    const errorLog = loggedLines.find(
      (entry) => entry.level === 'ERROR' && entry.statusCode === 500
    );
    expect(errorLog).toBeDefined();
    expect(errorLog.url).toBe('/api/admin/users');
  });
});
