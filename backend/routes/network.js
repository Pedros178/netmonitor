const router = require('express').Router();
const networkScanner = require('../services/networkScanner');
const si = require('systeminformation');

// GET /api/network/devices — known devices
router.get('/devices', (req, res) => {
  const devices = networkScanner.getDevices();
  res.json({ success: true, data: devices, total: devices.length });
});

// POST /api/network/scan — trigger scan
router.post('/scan', async (req, res, next) => {
  try {
    const result = await networkScanner.scan();
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// GET /api/network/scan/status
router.get('/scan/status', (req, res) => {
  res.json({ success: true, data: networkScanner.getStatus() });
});

// GET /api/network/interfaces — live interface stats
router.get('/interfaces', async (req, res, next) => {
  try {
    const [ifaces, stats] = await Promise.all([
      si.networkInterfaces(),
      si.networkStats(),
    ]);
    const ifaceArr = Array.isArray(ifaces) ? ifaces : [ifaces];
    res.json({ success: true, data: { interfaces: ifaceArr, stats } });
  } catch (err) {
    next(err);
  }
});

// GET /api/network/connections — active TCP/UDP connections
router.get('/connections', async (req, res, next) => {
  try {
    const connections = await si.networkConnections();
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const filtered = connections
      .filter(c => c.peerAddress && c.peerAddress !== '0.0.0.0')
      .slice(0, limit);
    res.json({ success: true, data: filtered, total: connections.length });
  } catch (err) {
    next(err);
  }
});

// GET /api/network/internet — internet connectivity check
router.get('/internet', async (req, res, next) => {
  try {
    const check = await si.inetChecksite('www.google.com');
    res.json({ success: true, data: check });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
