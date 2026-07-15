const router = require('express').Router();
const si = require('systeminformation');
const wsManager = require('../services/wsManager');
const metricsService = require('../services/metricsService');
const os = require('os');

// GET /api/system/info — comprehensive static info
router.get('/info', async (req, res, next) => {
  try {
    const [cpu, mem, osInfo, sys, graphics, audio] = await Promise.all([
      si.cpu(),
      si.mem(),
      si.osInfo(),
      si.system(),
      si.graphics().catch(() => ({ controllers: [], displays: [] })),
      si.audio().catch(() => []),
    ]);
    res.json({ success: true, data: { cpu, mem, os: osInfo, system: sys, graphics, audio } });
  } catch (err) {
    next(err);
  }
});

// GET /api/system/storage — all storage devices
router.get('/storage', async (req, res, next) => {
  try {
    const [diskLayout, fsSize, blockDevices] = await Promise.all([
      si.diskLayout(),
      si.fsSize(),
      si.blockDevices().catch(() => []),
    ]);
    res.json({ success: true, data: { diskLayout, fsSize, blockDevices } });
  } catch (err) {
    next(err);
  }
});

// GET /api/system/uptime
router.get('/uptime', (req, res) => {
  const uptimeSec = os.uptime();
  const d = Math.floor(uptimeSec / 86400);
  const h = Math.floor((uptimeSec % 86400) / 3600);
  const m = Math.floor((uptimeSec % 3600) / 60);
  const s = Math.floor(uptimeSec % 60);
  res.json({
    success: true,
    data: {
      seconds: uptimeSec,
      formatted: `${d}d ${h}h ${m}m ${s}s`,
      days: d, hours: h, minutes: m,
      hostname: os.hostname(),
      platform: os.platform(),
      release: os.release(),
      arch: os.arch(),
    },
  });
});

// GET /api/system/health — server health check (for load balancers / monitoring)
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    ts: Date.now(),
    uptime: process.uptime(),
    ws: wsManager.getStats(),
    pid: process.pid,
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0',
  });
});

// GET /api/system/ws-stats — WebSocket connection stats
router.get('/ws-stats', (req, res) => {
  res.json({ success: true, data: wsManager.getStats() });
});

module.exports = router;
