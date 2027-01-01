require('dotenv').config();

const createApp = require('./app');
const { initDatabase, closeDatabase } = require('./config/db');
const logger = require('./config/logger');

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const dbStatus = await initDatabase();
  const app = createApp();

  const server = app.listen(PORT, () => {
    logger.info('E-Commerce API server started', {
      port: PORT,
      databaseMode: dbStatus.mode,
      nodeEnv: process.env.NODE_ENV || 'development'
    });
  });

  const shutdown = async (signal) => {
    logger.info('Shutdown signal received', { signal });
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  return server;
}

if (require.main === module) {
  startServer().catch((err) => { logger.error('Failed to start server', { error: err.message }); process.exit(1); });
}

module.exports = { startServer };
