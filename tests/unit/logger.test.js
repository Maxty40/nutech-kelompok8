const logger = require('../../app/config/logger');

describe('structured JSON logger (unit)', () => {
  let stdoutSpy;

  beforeEach(() => {
    stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  test('writes INFO log as valid JSON line with timestamp and metadata', () => {
    logger.info('Server started', { method: 'GET', url: '/health', statusCode: 200 });

    expect(stdoutSpy).toHaveBeenCalledTimes(1);
    const raw = stdoutSpy.mock.calls[0][0];
    expect(raw.endsWith('\n')).toBe(true);

    const parsed = JSON.parse(raw.trim());
    expect(parsed.level).toBe('INFO');
    expect(parsed.message).toBe('Server started');
    expect(parsed.method).toBe('GET');
    expect(parsed.url).toBe('/health');
    expect(parsed.statusCode).toBe(200);
    expect(parsed.timestamp).toBeDefined();
  });

  test('writes WARN log with WARN level', () => {
    const entry = logger.warn('Client warning', { statusCode: 400 });
    expect(entry.level).toBe('WARN');
    expect(entry.statusCode).toBe(400);
  });

  test('writes ERROR log with ERROR level', () => {
    const entry = logger.error('Server failure', { statusCode: 500 });
    expect(entry.level).toBe('ERROR');
    expect(entry.statusCode).toBe(500);
  });
});
