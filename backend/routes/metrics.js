const router = require('express').Router();
const metricsService = require('../services/metricsService');
const si = require('systeminformation');

// GET /api/metrics/current — latest snapshot
router.get('/current', async (req, res, next) => {
  try {
    const metrics = await metricsService.collectMetrics();
    res.json({ success: true, data: metrics });
  } catch (err) {
    next(err);
  }
});

// GET /api/metrics/history — time-series history
router.get('/history', (req, res) => {
  const history = metricsService.getHistory();
  res.json({ success: true, data: history });
});

// GET /api/metrics/alerts — alert log
router.get('/alerts', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const alerts = metricsService.getAlerts().slice(0, limit);
  res.json({ success: true, data: alerts, total: alerts.length });
});

// GET /api/metrics/system — static system info
router.get('/system', async (req, res, next) => {
  try {
    const info = await metricsService.getStaticInfo();
    res.json({ success: true, data: info });
  } catch (err) {
    next(err);
  }
});

// GET /api/metrics/processes — top processes
router.get('/processes', async (req, res, next) => {
  try {
    const procs = await si.processes();
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const sort = req.query.sort || 'cpu';
    const top = (procs.list || [])
      .sort((a, b) => b[sort] - a[sort])
      .slice(0, limit)
      .map(p => ({
        pid: p.pid,
        name: p.name,
        cpu: Math.round(p.cpu * 10) / 10,
        mem: Math.round(p.mem * 10) / 10,
        memRss: p.memRss,
        state: p.state,
        started: p.started,
        user: p.user,
        command: p.command,
      }));
    res.json({ success: true, data: { total: procs.all, running: procs.running, list: top } });
  } catch (err) {
    next(err);
  }
});

// GET /api/metrics/thresholds — current alert thresholds
router.get('/thresholds', (req, res) => {
  res.json({ success: true, data: metricsService.thresholds });
});

// PUT /api/metrics/thresholds — update thresholds
router.put('/thresholds', (req, res) => {
  const allowed = ['cpu', 'ram', 'disk', 'net'];
  const updates = {};
  allowed.forEach(key => {
    if (req.body[key] !== undefined) {
      const val = parseFloat(req.body[key]);
      if (!isNaN(val) && val > 0 && val <= 100) {
        metricsService.thresholds[key] = val;
        updates[key] = val;
      }
    }
  });
  res.json({ success: true, data: metricsService.thresholds, updated: updates });
});

module.exports = router;
