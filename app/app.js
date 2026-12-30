const path = require('node:path');
const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const observabilityRoutes = require('./routes/observability');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const adminRoutes = require('./routes/admin');
const logger = require('./config/logger');

const DEFAULT_ALLOWED_ORIGINS = ['http://localhost:3000', 'http://localhost:5173'];

function getAllowedOrigins() {
  if (!process.env.CORS_ORIGINS) {
    return DEFAULT_ALLOWED_ORIGINS;
  }

  return process.env.CORS_ORIGINS
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function createApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  // TODO: VULN-5 - DAST/Security Misconfiguration: Security headers (Helmet) intentionally omitted and X-Powered-By left enabled.
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        const corsError = new Error('Not allowed by CORS');
        corsError.statusCode = 403;
        return callback(corsError);
      },
      credentials: true,
    })
  );

  app.use(express.json());
  app.use(requestLogger);

  app.use('/', observabilityRoutes);
  app.use('/api', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

  app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    logger.error('Unhandled application error', {
      method: req.method,
      url: req.originalUrl,
      error: err.message,
    });
    res.status(statusCode).json({
      error: statusCode === 403 ? 'Origin not allowed by CORS' : 'Internal server error',
    });
  });

  return app;
}

module.exports = createApp;
