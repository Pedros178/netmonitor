export default {
  port: parseInt(process.env.PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  logLevel: process.env.LOG_LEVEL || 'info',
  metricsInterval: parseInt(process.env.METRICS_INTERVAL) || 1000,
  maxHistoryPoints: parseInt(process.env.MAX_HISTORY_POINTS) || 300,
  thresholds: {
    cpu: { warn: 75, critical: 90 },
    ram: { warn: 80, critical: 90 },
    disk: { warn: 85, critical: 95 },
  },
};
