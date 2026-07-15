const si = require('systeminformation');
const logger = require('../utils/logger');
const { EventEmitter } = require('events');

class MetricsService extends EventEmitter {
  constructor() {
    super();
    this.interval = null;
    this.intervalMs = parseInt(process.env.METRICS_INTERVAL_MS) || 2000;
    this.history = {
      cpu: [],
      ram: [],
      netRx: [],
      netTx: [],
      diskRead: [],
      diskWrite: [],
    };
    this.maxHistory = 120; // 4 min at 2s
    this.alerts = [];
    this.maxAlerts = 50;
    this.thresholds = {
      cpu: parseInt(process.env.CPU_ALERT_THRESHOLD) || 85,
      ram: parseInt(process.env.RAM_ALERT_THRESHOLD) || 80,
      disk: parseInt(process.env.DISK_ALERT_THRESHOLD) || 90,
      net: parseInt(process.env.NET_ALERT_THRESHOLD_MBPS) || 900,
    };
    this._prevNet = null;
    this._prevDisk = null;
    this._staticInfo = null;
  }

  async getStaticInfo() {
    if (this._staticInfo) return this._staticInfo;
    try {
      const [cpu, mem, os, sys, bios] = await Promise.all([
        si.cpu(),
        si.mem(),
        si.osInfo(),
        si.system(),
        si.bios(),
      ]);
      this._staticInfo = { cpu, mem, os, sys, bios };
      return this._staticInfo;
    } catch (err) {
      logger.error('Error fetching static info', { err: err.message });
      return {};
    }
  }

  async collectMetrics() {
    try {
      const [
        cpuLoad,
        mem,
        networkStats,
        disksIO,
        fsSize,
        processes,
        temp,
        networkInterfaces,
      ] = await Promise.all([
        si.currentLoad(),
        si.mem(),
        si.networkStats(),
        si.disksIO(),
        si.fsSize(),
        si.processes(),
        si.cpuTemperature().catch(() => ({ main: null })),
        si.networkInterfaces(),
      ]);

      const now = Date.now();

      // ── CPU ──────────────────────────────────────────────────────────────
      const cpuPercent = Math.round(cpuLoad.currentLoad * 10) / 10;
      const cpuCores = (cpuLoad.cpus || []).map((c, i) => ({
        core: i,
        load: Math.round(c.load * 10) / 10,
      }));

      // ── RAM ──────────────────────────────────────────────────────────────
      const ramTotal = mem.total;
      const ramUsed = mem.active;
      const ramFree = mem.available;
      const ramPercent = Math.round((ramUsed / ramTotal) * 1000) / 10;
      const swapTotal = mem.swaptotal;
      const swapUsed = mem.swapused;

      // ── NETWORK ──────────────────────────────────────────────────────────
      let netRxMbps = 0, netTxMbps = 0;
      const primaryNet = networkStats[0];
      if (primaryNet && this._prevNet) {
        const dt = (now - this._prevNet.ts) / 1000;
        netRxMbps = Math.max(0, ((primaryNet.rx_bytes - this._prevNet.rx) / dt) / 125000);
        netTxMbps = Math.max(0, ((primaryNet.tx_bytes - this._prevNet.tx) / dt) / 125000);
        netRxMbps = Math.round(netRxMbps * 100) / 100;
        netTxMbps = Math.round(netTxMbps * 100) / 100;
      }
      if (primaryNet) {
        this._prevNet = { ts: now, rx: primaryNet.rx_bytes, tx: primaryNet.tx_bytes };
      }

      // ── DISK I/O ─────────────────────────────────────────────────────────
      let diskReadMBs = 0, diskWriteMBs = 0;
      if (disksIO && this._prevDisk) {
        const dt = (now - this._prevDisk.ts) / 1000;
        diskReadMBs = Math.max(0, ((disksIO.rIO_sec || 0)));
        diskWriteMBs = Math.max(0, ((disksIO.wIO_sec || 0)));
      }
      if (disksIO) this._prevDisk = { ts: now };

      // ── DISK USAGE ───────────────────────────────────────────────────────
      const disks = (fsSize || []).map(d => ({
        fs: d.fs,
        mount: d.mount,
        type: d.type,
        size: d.size,
        used: d.used,
        available: d.available,
        percent: Math.round(d.use * 10) / 10,
      })).filter(d => d.size > 0);

      // ── PROCESSES ────────────────────────────────────────────────────────
      const topProcs = (processes.list || [])
        .sort((a, b) => b.cpu - a.cpu)
        .slice(0, 10)
        .map(p => ({
          pid: p.pid,
          name: p.name,
          cpu: Math.round(p.cpu * 10) / 10,
          mem: Math.round(p.mem * 10) / 10,
          state: p.state,
        }));

      // ── NETWORK INTERFACES ────────────────────────────────────────────────
      const ifaces = (Array.isArray(networkInterfaces) ? networkInterfaces : [networkInterfaces])
        .filter(i => i && i.ip4)
        .map(i => ({
          iface: i.iface,
          ip4: i.ip4,
          ip6: i.ip6,
          mac: i.mac,
          speed: i.speed,
          type: i.type,
          operstate: i.operstate,
        }));

      const metrics = {
        ts: now,
        cpu: {
          percent: cpuPercent,
          cores: cpuCores,
          temperature: temp.main,
        },
        ram: {
          total: ramTotal,
          used: ramUsed,
          free: ramFree,
          percent: ramPercent,
          swapTotal,
          swapUsed,
          swapPercent: swapTotal > 0 ? Math.round((swapUsed / swapTotal) * 1000) / 10 : 0,
        },
        net: {
          rxMbps: netRxMbps,
          txMbps: netTxMbps,
          interfaces: ifaces,
        },
        disk: {
          readMBs: diskReadMBs,
          writeMBs: diskWriteMBs,
          partitions: disks,
        },
        processes: {
          total: processes.all || 0,
          running: processes.running || 0,
          top: topProcs,
        },
      };

      // ── HISTORY ──────────────────────────────────────────────────────────
      const push = (arr, val) => {
        arr.push({ ts: now, v: val });
        if (arr.length > this.maxHistory) arr.shift();
      };
      push(this.history.cpu, cpuPercent);
      push(this.history.ram, ramPercent);
      push(this.history.netRx, netRxMbps);
      push(this.history.netTx, netTxMbps);
      push(this.history.diskRead, diskReadMBs);
      push(this.history.diskWrite, diskWriteMBs);

      // ── ALERTS ───────────────────────────────────────────────────────────
      this._checkAlerts(metrics);

      this.emit('metrics', metrics);
      return metrics;
    } catch (err) {
      logger.error('Error collecting metrics', { err: err.message });
    }
  }

  _checkAlerts(metrics) {
    const now = Date.now();
    const addAlert = (level, category, message, value) => {
      const alert = { id: `${category}-${now}`, ts: now, level, category, message, value };
      this.alerts.unshift(alert);
      if (this.alerts.length > this.maxAlerts) this.alerts.pop();
      this.emit('alert', alert);
      logger.warn('ALERT', { level, category, message, value });
    };

    if (metrics.cpu.percent >= this.thresholds.cpu) {
      addAlert('critical', 'cpu', `CPU usage critical: ${metrics.cpu.percent}%`, metrics.cpu.percent);
    }
    if (metrics.ram.percent >= this.thresholds.ram) {
      addAlert('warning', 'ram', `RAM usage high: ${metrics.ram.percent}%`, metrics.ram.percent);
    }
    const mainDisk = metrics.disk.partitions[0];
    if (mainDisk && mainDisk.percent >= this.thresholds.disk) {
      addAlert('critical', 'disk', `Disk ${mainDisk.mount} at ${mainDisk.percent}%`, mainDisk.percent);
    }
    const totalNet = metrics.net.rxMbps + metrics.net.txMbps;
    if (totalNet >= this.thresholds.net) {
      addAlert('warning', 'net', `Network saturation: ${totalNet.toFixed(1)} Mb/s`, totalNet);
    }
  }

  start() {
    if (this.interval) return;
    logger.info(`MetricsService starting — interval: ${this.intervalMs}ms`);
    this.collectMetrics(); // immediate first tick
    this.interval = setInterval(() => this.collectMetrics(), this.intervalMs);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      logger.info('MetricsService stopped');
    }
  }

  getHistory() {
    return this.history;
  }

  getAlerts() {
    return this.alerts;
  }
}

module.exports = new MetricsService();
