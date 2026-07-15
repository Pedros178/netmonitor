const si = require('systeminformation');
const { EventEmitter } = require('events');
const logger = require('../utils/logger');

class NetworkScannerService extends EventEmitter {
  constructor() {
    super();
    this.devices = new Map();
    this.scanning = false;
    this.lastScan = null;
  }

  async scan() {
    if (this.scanning) return { scanning: true, devices: this.getDevices() };
    this.scanning = true;
    this.emit('scan:start');
    logger.info('Network scan started');

    try {
      const [networkInterfaces, inetChecksite] = await Promise.all([
        si.networkInterfaces(),
        si.inetChecksite('www.google.com').catch(() => ({ ok: false, ms: null })),
      ]);

      // Get ARP table / connected devices
      let discovered = [];
      try {
        const networkConnections = await si.networkConnections();
        const seen = new Set();
        networkConnections.forEach(c => {
          if (c.peerAddress && c.peerAddress !== '0.0.0.0' && c.peerAddress !== '::') {
            if (!seen.has(c.peerAddress)) {
              seen.add(c.peerAddress);
              discovered.push({
                ip: c.peerAddress,
                port: c.peerPort,
                protocol: c.protocol,
                state: c.state,
              });
            }
          }
        });
      } catch (e) {
        logger.warn('ARP/connections scan partial', { err: e.message });
      }

      // Self interfaces
      const ifaces = (Array.isArray(networkInterfaces) ? networkInterfaces : [networkInterfaces])
        .filter(i => i && i.ip4 && i.ip4 !== '127.0.0.1');

      const selfDevices = ifaces.map(i => ({
        id: `self-${i.iface}`,
        hostname: require('os').hostname(),
        ip: i.ip4,
        mac: i.mac || 'N/A',
        type: 'self',
        vendor: 'Local Machine',
        iface: i.iface,
        speed: i.speed,
        status: 'online',
        firstSeen: this.devices.get(`self-${i.iface}`)?.firstSeen || Date.now(),
        lastSeen: Date.now(),
      }));

      selfDevices.forEach(d => this.devices.set(d.id, d));

      const now = Date.now();
      this.lastScan = now;
      this.scanning = false;
      this.emit('scan:complete', { devices: this.getDevices(), internet: inetChecksite });
      logger.info('Network scan complete', { deviceCount: this.devices.size });

      return {
        scanning: false,
        lastScan: now,
        internet: inetChecksite,
        devices: this.getDevices(),
      };
    } catch (err) {
      this.scanning = false;
      logger.error('Network scan error', { err: err.message });
      this.emit('scan:error', { error: err.message });
      return { scanning: false, error: err.message, devices: this.getDevices() };
    }
  }

  getDevices() {
    return Array.from(this.devices.values());
  }

  getStatus() {
    return {
      scanning: this.scanning,
      lastScan: this.lastScan,
      deviceCount: this.devices.size,
    };
  }
}

module.exports = new NetworkScannerService();
