import si from 'systeminformation';
import logger from '../utils/logger.js';

const INTERVAL_MS = 1000;

export class MetricsCollector {
  constructor(wsManager, alertsService) {
    this.wsManager = wsManager;
    this.alertsService = alertsService;
    this.intervalId = null;
    this.history = { cpu: [], ram: [], netRx: [], netTx: [], diskRead: [], diskWrite: [] };
    this.maxHistory = 300;
    this.prevNet = null;
    this.prevDisk = {};
  }

  async collectAll() {
    try {
      const [cpu, mem, disk, net, load, processes, osInfo, temp] = await Promise.all([
        si.currentLoad(),
        si.mem(),
        si.fsSize(),
        si.networkStats(),
        si.fullLoad(),
        si.processes(),
        si.osInfo(),
        si.cpuTemperature().catch(() => ({ main: null })),
      ]);

      const cpuUsage = parseFloat(cpu.currentLoad.toFixed(2));
      const ramTotal = mem.total;
      const ramUsed = mem.active;
      const ramPercent = parseFloat(((ramUsed / ramTotal) * 100).toFixed(2));

      const mainDisk = disk.find(d => d.mount === '/' || d.mount === 'C:') || disk[0] || {};
      const diskPercent = mainDisk.use || 0;

      const netIface = net[0] || {};
      let netRx = 0, netTx = 0;
      if (this.prevNet) {
        netRx = Math.max(0, (netIface.rx_bytes - this.prevNet.rx) / 1024 / 1024 * 8);
        netTx = Math.max(0, (netIface.tx_bytes - this.prevNet.tx) / 1024 / 1024 * 8);
      }
      this.prevNet = { rx: netIface.rx_bytes || 0, tx: netIface.tx_bytes || 0 };

      let diskReadSpeed = 0, diskWriteSpeed = 0;
      try {
        const diskIO = await si.disksIO();
        if (diskIO) {
          diskReadSpeed = Math.max(0, (diskIO.rIO_sec || 0) / 1024 / 1024);
          diskWriteSpeed = Math.max(0, (diskIO.wIO_sec || 0) / 1024 / 1024);
        }
      } catch (_) {}

      const ts = Date.now();
      const payload = {
        timestamp: ts,
        cpu: {
          usage: cpuUsage,
          cores: cpu.cpus?.map(c => parseFloat(c.load.toFixed(1))) || [],
          temperature: temp.main,
        },
        ram: {
          total: ramTotal,
          used: ramUsed,
          free: mem.available,
          percent: ramPercent,
          swap: {
            total: mem.swaptotal,
            used: mem.swapused,
            percent: mem.swaptotal > 0 ? parseFloat(((mem.swapused / mem.swaptotal) * 100).toFixed(2)) : 0,
          },
        },
        disk: {
          percent: parseFloat(diskPercent.toFixed(2)),
          total: mainDisk.size || 0,
          used: mainDisk.used || 0,
          free: (mainDisk.size || 0) - (mainDisk.used || 0),
          readSpeed: parseFloat(diskReadSpeed.toFixed(3)),
          writeSpeed: parseFloat(diskWriteSpeed.toFixed(3)),
          partitions: disk.map(d => ({
            mount: d.mount, size: d.size, used: d.used,
            use: parseFloat((d.use || 0).toFixed(2)), fs: d.fs, type: d.type,
          })),
        },
        network: {
          download: parseFloat(netRx.toFixed(3)),
          upload: parseFloat(netTx.toFixed(3)),
          iface: netIface.iface || 'eth0',
          totalRx: netIface.rx_bytes || 0,
          totalTx: netIface.tx_bytes || 0,
        },
        processes: {
          total: processes.all,
          running: processes.running,
          sleeping: processes.sleeping,
          top: (processes.list || [])
            .sort((a, b) => b.cpu - a.cpu)
            .slice(0, 10)
            .map(p => ({ pid: p.pid, name: p.name, cpu: parseFloat((p.cpu||0).toFixed(1)), mem: parseFloat((p.mem||0).toFixed(1)), state: p.state })),
        },
        os: {
          platform: osInfo.platform,
          distro: osInfo.distro,
          release: osInfo.release,
          hostname: osInfo.hostname,
          arch: osInfo.arch,
          uptime: Math.floor(si.time().uptime || 0),
        },
      };

      this._push('cpu', ts, cpuUsage);
      this._push('ram', ts, ramPercent);
      this._push('netRx', ts, parseFloat(netRx.toFixed(3)));
      this._push('netTx', ts, parseFloat(netTx.toFixed(3)));
      this._push('diskRead', ts, parseFloat(diskReadSpeed.toFixed(3)));
      this._push('diskWrite', ts, parseFloat(diskWriteSpeed.toFixed(3)));

      this.alertsService.evaluate({ cpuUsage, ramPercent, diskPercent });
      this.wsManager.broadcast({ type: 'metrics', data: payload });
    } catch (err) {
      logger.error('MetricsCollector error:', err.message);
    }
  }

  _push(key, ts, v) {
    this.history[key].push({ ts, v });
    if (this.history[key].length > this.maxHistory) this.history[key].shift();
  }

  getHistory() { return this.history; }

  start() {
    logger.info('MetricsCollector started');
    this.collectAll();
    this.intervalId = setInterval(() => this.collectAll(), INTERVAL_MS);
  }

  stop() {
    if (this.intervalId) { clearInterval(this.intervalId); logger.info('MetricsCollector stopped'); }
  }
}
