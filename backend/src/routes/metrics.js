import { Router } from 'express';
import si from 'systeminformation';

const router = Router();

// GET /api/metrics/current - snapshot of all metrics
router.get('/current', async (req, res, next) => {
  try {
    const [cpu, mem, disk, net, temp] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsSize(),
      si.networkStats(),
      si.cpuTemperature().catch(() => ({ main: null })),
    ]);
    res.json({
      success: true,
      data: {
        cpu: { usage: parseFloat(cpu.currentLoad.toFixed(2)), temperature: temp.main },
        ram: { total: mem.total, used: mem.active, percent: parseFloat(((mem.active/mem.total)*100).toFixed(2)) },
        disk: disk.map(d => ({ mount: d.mount, size: d.size, used: d.used, use: d.use, fs: d.fs })),
        network: { download: 0, upload: 0, iface: net[0]?.iface || 'eth0' },
      },
    });
  } catch (err) { next(err); }
});

// GET /api/metrics/cpu - CPU info + static details
router.get('/cpu', async (req, res, next) => {
  try {
    const [load, info, cpuData] = await Promise.all([si.currentLoad(), si.cpu(), si.cpuTemperature().catch(() => ({}))]);
    res.json({
      success: true,
      data: {
        usage: parseFloat(load.currentLoad.toFixed(2)),
        cores: load.cpus?.map((c, i) => ({ core: i, load: parseFloat(c.load.toFixed(1)) })) || [],
        info: { manufacturer: info.manufacturer, brand: info.brand, speed: info.speed, cores: info.cores, physicalCores: info.physicalCores },
        temperature: cpuData.main || null,
      },
    });
  } catch (err) { next(err); }
});

// GET /api/metrics/ram
router.get('/ram', async (req, res, next) => {
  try {
    const mem = await si.mem();
    res.json({
      success: true,
      data: {
        total: mem.total, used: mem.active, free: mem.available,
        percent: parseFloat(((mem.active/mem.total)*100).toFixed(2)),
        swap: { total: mem.swaptotal, used: mem.swapused },
        buffers: mem.buffers, cached: mem.cached,
      },
    });
  } catch (err) { next(err); }
});

// GET /api/metrics/disk
router.get('/disk', async (req, res, next) => {
  try {
    const [disk, io] = await Promise.all([si.fsSize(), si.disksIO().catch(() => ({}))]);
    res.json({
      success: true,
      data: {
        partitions: disk.map(d => ({ mount: d.mount, size: d.size, used: d.used, use: parseFloat((d.use||0).toFixed(2)), fs: d.fs, type: d.type })),
        io: { readSpeed: io.rIO_sec || 0, writeSpeed: io.wIO_sec || 0 },
      },
    });
  } catch (err) { next(err); }
});

// GET /api/metrics/network
router.get('/network', async (req, res, next) => {
  try {
    const [stats, ifaces] = await Promise.all([si.networkStats(), si.networkInterfaces()]);
    res.json({
      success: true,
      data: {
        stats: stats.map(s => ({ iface: s.iface, rx_bytes: s.rx_bytes, tx_bytes: s.tx_bytes, rx_sec: s.rx_sec, tx_sec: s.tx_sec })),
        interfaces: (Array.isArray(ifaces) ? ifaces : [ifaces]).map(i => ({ iface: i.iface, ip4: i.ip4, ip6: i.ip6, mac: i.mac, type: i.type, speed: i.speed })),
      },
    });
  } catch (err) { next(err); }
});

// GET /api/metrics/processes
router.get('/processes', async (req, res, next) => {
  try {
    const procs = await si.processes();
    const limit = parseInt(req.query.limit) || 20;
    const sort = req.query.sort || 'cpu';
    const list = (procs.list || []).sort((a, b) => b[sort] - a[sort]).slice(0, limit);
    res.json({
      success: true,
      data: {
        total: procs.all, running: procs.running, sleeping: procs.sleeping,
        list: list.map(p => ({ pid: p.pid, name: p.name, cpu: parseFloat((p.cpu||0).toFixed(1)), mem: parseFloat((p.mem||0).toFixed(1)), state: p.state, started: p.started })),
      },
    });
  } catch (err) { next(err); }
});

export default router;
