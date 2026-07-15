const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const colors = { error: '\x1b[31m', warn: '\x1b[33m', info: '\x1b[36m', debug: '\x1b[90m', reset: '\x1b[0m' };

const currentLevel = levels[process.env.LOG_LEVEL] ?? levels.info;

function log(level, ...args) {
  if (levels[level] > currentLevel) return;
  const ts = new Date().toISOString();
  const color = colors[level] || '';
  console.log(`${colors.reset}${ts} ${color}[${level.toUpperCase()}]${colors.reset}`, ...args);
}

const logger = {
  error: (...a) => log('error', ...a),
  warn:  (...a) => log('warn', ...a),
  info:  (...a) => log('info', ...a),
  debug: (...a) => log('debug', ...a),
};

export default logger;
