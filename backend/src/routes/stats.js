import { Router } from 'express';
import si from 'systeminformation';

const router = Router();

router.get('/summary', async (req, res, next) => {
  try {
    const [cpu, mem, disk, net, uptime] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsSize(),
      si.networkStats(),
      Promise.resolve(si.time()),
    ]);
    const mainDisk = disk.find(d => d.mount === '/' || d.mount === 'C:') || disk[0] || {};
    res.json({
      success: true,
      data: {
        cpu: parseFloat(cpu.currentLoad.toFixed(2)),
        ram: parseFloat(((mem.active/mem.total)*100).toFixed(2)),
        disk: parseFloat((mainDisk.use||0).toFixed(2)),
        network: { rx: net[0]?.rx_bytes || 0, tx: net[0]?.tx_bytes || 0 },
        uptime: uptime.uptime,
        timestamp: Date.now(),
      },
    });
  } catch (err) { next(err); }
});

router.get('/history', (req, res) => {
  const collector = req.app.locals.metricsCollector;
  if (!collector) return res.json({ success: true, data: {} });
  res.json({ success: true, data: collector.getHistory() });
});

export default router;
