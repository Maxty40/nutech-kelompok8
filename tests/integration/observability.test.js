const request = require('supertest');
const createApp = require('../../app/app');

describe('Observability endpoints & middleware (integration)', () => {
  let app;
  let stdoutSpy;

  beforeEach(() => {
    stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    app = createApp();
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  test('GET /health returns 200 and {"status":"healthy"}', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'healthy' });
  });

  test('GET /metrics exposes Prometheus metrics for requests, errors, and latency', async () => {
    await request(app).get('/health');
    await request(app).get('/non-existent-route');

    const res = await request(app).get('/metrics');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/plain/);
    expect(res.text).toContain('http_requests_total');
    expect(res.text).toContain('http_errors_total');
    expect(res.text).toContain('http_request_duration_seconds');
  });

  test('unknown route returns 404 JSON and emits WARN structured log', async () => {
    const res = await request(app).get('/api/unknown-path');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Endpoint not found' });

    const loggedLines = stdoutSpy.mock.calls.map((c) => JSON.parse(c[0].trim()));
    const warnLog = loggedLines.find((entry) => entry.url === '/api/unknown-path');
    expect(warnLog).toBeDefined();
    expect(warnLog.level).toBe('WARN');
    expect(warnLog.statusCode).toBe(404);
    expect(warnLog.responseTime).toMatch(/ms$/);
  });

  test('logs INFO JSON entry for successful requests', async () => {
    await request(app).get('/health');

    const loggedLines = stdoutSpy.mock.calls.map((c) => JSON.parse(c[0].trim()));
    const infoLog = loggedLines.find((entry) => entry.url === '/health');
    expect(infoLog).toBeDefined();
    expect(infoLog.level).toBe('INFO');
    expect(infoLog.method).toBe('GET');
    expect(infoLog.statusCode).toBe(200);
  });

  test('rejects untrusted CORS origin with 403', async () => {
    const res = await request(app)
      .get('/health')
      .set('Origin', 'https://untrusted.example.com');

    expect(res.status).toBe(403);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('allows trusted CORS origin from allowlist', async () => {
    const res = await request(app)
      .get('/health')
      .set('Origin', 'http://localhost:3000');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
  });

});
