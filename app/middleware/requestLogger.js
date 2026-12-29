const logger = require('../config/logger');
const {
  httpRequestsTotal,
  httpErrorsTotal,
  httpRequestDurationSeconds
} = require('./metrics');

function resolveRouteLabel(req) {
  if (req.route && req.route.path) {
    return `${req.baseUrl || ''}${req.route.path}`;
  }
  return req.path || req.originalUrl || 'unknown';
}

function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    const durationSec = durationMs / 1000;
    const statusCode = res.statusCode;
    const route = resolveRouteLabel(req);
    const labels = {
      method: req.method,
      route,
      status_code: String(statusCode)
    };

    httpRequestsTotal.inc(labels);
    httpRequestDurationSeconds.observe(labels, durationSec);

    if (statusCode >= 400) {
      httpErrorsTotal.inc(labels);
    }

    const logPayload = {
      method: req.method,
      url: req.originalUrl,
      statusCode,
      responseTime: `${durationMs.toFixed(2)}ms`
    };

    if (statusCode >= 500) {
      logger.error('HTTP request failed', logPayload);
    } else if (statusCode >= 400) {
      logger.warn('HTTP client error', logPayload);
    } else {
      logger.info('HTTP request completed', logPayload);
    }
  });

  next();
}

module.exports = requestLogger;
