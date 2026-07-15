require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

const logger = require('./utils/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const metricsService = require('./services/metricsService');
const wsManager = require('./services/wsManager');
const networkScanner = require('./services/networkScanner');

const app = express();
const server = http.createServer(app);

// ── SECURITY ─────────────────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // allow frontend inline scripts in dev
  crossOriginEmbedderPolicy: false,
}));

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── RATE LIMITING ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please slow down.' },
});
app.use('/api/', limiter);

// ── BODY & COMPRESSION ────────────────────────────────────────────────────────
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// ── LOGGING ───────────────────────────────────────────────────────────────────
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
  skip: (req) => req.path === '/api/system/health',
}));

// ── ROUTES ────────────────────────────────────────────────────────────────────
app.use('/api/metrics', require('./routes/metrics'));
app.use('/api/network', require('./routes/network'));
app.use('/api/system',  require('./routes/system'));

// ── API ROOT ──────────────────────────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    name: 'NetMonitor API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      metrics:  ['/api/metrics/current', '/api/metrics/history', '/api/metrics/alerts', '/api/metrics/processes', '/api/metrics/system', '/api/metrics/thresholds'],
      network:  ['/api/network/devices', '/api/network/scan', '/api/network/interfaces', '/api/network/connections', '/api/network/internet'],
      system:   ['/api/system/info', '/api/system/storage', '/api/system/uptime', '/api/system/health', '/api/system/ws-stats'],
    },
    websocket: 'ws://localhost:PORT/ws',
  });
});

// ── SERVE FRONTEND (PRODUCTION) ───────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '..', 'frontend', 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// ── ERROR HANDLING ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── WEBSOCKET ─────────────────────────────────────────────────────────────────
wsManager.init(server);

// ── START ─────────────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
  logger.info(`🚀 NetMonitor server running at http://${HOST}:${PORT}`);
  logger.info(`🔌 WebSocket available at ws://${HOST}:${PORT}/ws`);
  logger.info(`📊 API docs at http://${HOST}:${PORT}/api`);
  logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);

  metricsService.start();
  networkScanner.scan();
});

// ── GRACEFUL SHUTDOWN ─────────────────────────────────────────────────────────
const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);
  metricsService.stop();
  wsManager.destroy();
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
  setTimeout(() => { logger.error('Force exit'); process.exit(1); }, 10_000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', { err: err.message, stack: err.stack });
  process.exit(1);
});
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', { reason: String(reason) });
});

module.exports = { app, server };
