const path = require('path');
const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const observabilityRoutes = require('./routes/observability');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const adminRoutes = require('./routes/admin');
const logger = require('./config/logger');

function createApp() {
  const app = express();
  app.disable('x-powered-by');

  // TODO: VULN-5 - DAST/Security Misconfiguration: Security headers (Helmet) intentionally omitted and X-Powered-By left enabled.

  // TODO: VULN-5 - DAST/Security Misconfiguration: Wildcard CORS allows requests from any origin.
  app.use(cors({ origin: process.env.ALLOWED_ORIGIN || 'http://localhost:3000' }));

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
    logger.error('Unhandled application error', {
      method: req.method,
      url: req.originalUrl,
      error: err.message
    });
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

module.exports = createApp;
