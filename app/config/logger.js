const LEVELS = {
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR'
};

function writeLog(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta
  };
  process.stdout.write(`${JSON.stringify(entry)}\n`);
  return entry;
}

const logger = {
  info(message, meta) {
    return writeLog(LEVELS.INFO, message, meta);
  },
  warn(message, meta) {
    return writeLog(LEVELS.WARN, message, meta);
  },
  error(message, meta) {
    return writeLog(LEVELS.ERROR, message, meta);
  }
};

module.exports = logger;
