import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { WebSocketServer } from 'ws';
import rateLimit from 'express-rate-limit';

import metricsRouter from './routes/metrics.js';
import devicesRouter from './routes/devices.js';
import alertsRouter from './routes/alerts.js';
import statsRouter from './routes/stats.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { MetricsCollector } from './services/MetricsCollector.js';
import { WebSocketManager } from './services/WebSocketManager.js';
import { AlertsService } from './services/AlertsService.js';
import logger from './utils/logger.js';

const app = express();
const server = http.createServer(app);

// ── Services (shared via app.locals) ─────────────────────────────────────
const alertsService = new AlertsService();
app.locals.alertsService = alertsService;

// ── Security & Middleware ─────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Rate Limiting ─────────────────────────────────────────────────────────
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500 });
app.use('/api', limiter);

// ── Health Check ──────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', uptime: process.uptime(), timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ── API Routes ────────────────────────────────────────────────────────────
app.use('/api/metrics', metricsRouter);
app.use('/api/devices', devicesRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/stats', statsRouter);

// ── Error Handlers ────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── WebSocket Server ──────────────────────────────────────────────────────
const wss = new WebSocketServer({ server, path: '/ws' });
const wsManager = new WebSocketManager(wss);
const collector = new MetricsCollector(wsManager, alertsService);
app.locals.metricsCollector = collector;

collector.start();

// ── Start ─────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  logger.info(`NetMonitor API  →  http://localhost:${PORT}`);
  logger.info(`WebSocket       →  ws://localhost:${PORT}/ws`);
  logger.info(`Environment     →  ${process.env.NODE_ENV || 'development'}`);
});

const gracefulShutdown = (sig) => {
  logger.info(`${sig} — shutting down...`);
  collector.stop();
  server.close(() => { logger.info('Closed.'); process.exit(0); });
};
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT',  () => gracefulShutdown('SIGINT'));
process.on('unhandledRejection', (r) => logger.error('UnhandledRejection:', r));

export default app;
