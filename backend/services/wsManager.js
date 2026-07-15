const { WebSocketServer, WebSocket } = require('ws');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');
const metricsService = require('../services/metricsService');
const networkScanner = require('../services/networkScanner');

class WSManager {
  constructor() {
    this.wss = null;
    this.clients = new Map(); // id -> { ws, subscriptions, meta }
    this.heartbeatInterval = null;
  }

  init(server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    logger.info('WebSocket server initialized on /ws');

    this.wss.on('connection', (ws, req) => this._onConnection(ws, req));

    // Forward metrics to all subscribed clients
    metricsService.on('metrics', (data) => {
      this._broadcast({ type: 'metrics', payload: data }, 'metrics');
    });

    metricsService.on('alert', (alert) => {
      this._broadcast({ type: 'alert', payload: alert }, 'alerts');
    });

    networkScanner.on('scan:complete', (data) => {
      this._broadcast({ type: 'scan_complete', payload: data }, 'network');
    });

    // Heartbeat to detect dead connections
    this.heartbeatInterval = setInterval(() => this._heartbeat(), 
      parseInt(process.env.WS_HEARTBEAT_INTERVAL) || 30000);
  }

  _onConnection(ws, req) {
    const id = uuidv4();
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const client = {
      ws,
      id,
      ip,
      connectedAt: Date.now(),
      subscriptions: new Set(['metrics', 'alerts', 'network']),
      alive: true,
    };
    this.clients.set(id, client);
    logger.info('WebSocket client connected', { id, ip, total: this.clients.size });

    // Send welcome + history
    this._send(ws, {
      type: 'connected',
      payload: {
        clientId: id,
        serverTime: Date.now(),
        history: metricsService.getHistory(),
        alerts: metricsService.getAlerts().slice(0, 20),
      },
    });

    ws.on('pong', () => { client.alive = true; });

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        this._handleMessage(client, msg);
      } catch (e) {
        logger.warn('WS invalid message', { id, err: e.message });
      }
    });

    ws.on('close', () => {
      this.clients.delete(id);
      logger.info('WebSocket client disconnected', { id, total: this.clients.size });
    });

    ws.on('error', (err) => {
      logger.error('WebSocket client error', { id, err: err.message });
      this.clients.delete(id);
    });
  }

  _handleMessage(client, msg) {
    switch (msg.type) {
      case 'subscribe':
        if (msg.channels) msg.channels.forEach(c => client.subscriptions.add(c));
        break;
      case 'unsubscribe':
        if (msg.channels) msg.channels.forEach(c => client.subscriptions.delete(c));
        break;
      case 'scan_network':
        networkScanner.scan();
        break;
      case 'get_history':
        this._send(client.ws, { type: 'history', payload: metricsService.getHistory() });
        break;
      case 'get_alerts':
        this._send(client.ws, { type: 'alerts_list', payload: metricsService.getAlerts() });
        break;
      case 'ping':
        this._send(client.ws, { type: 'pong', payload: { ts: Date.now() } });
        break;
      default:
        logger.debug('Unknown WS message type', { type: msg.type });
    }
  }

  _broadcast(msg, channel) {
    const data = JSON.stringify(msg);
    this.clients.forEach(({ ws, subscriptions }) => {
      if (ws.readyState === WebSocket.OPEN && (!channel || subscriptions.has(channel))) {
        ws.send(data);
      }
    });
  }

  _send(ws, msg) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  _heartbeat() {
    this.clients.forEach((client, id) => {
      if (!client.alive) {
        client.ws.terminate();
        this.clients.delete(id);
        return;
      }
      client.alive = false;
      client.ws.ping();
    });
  }

  getStats() {
    return {
      connected: this.clients.size,
      clients: Array.from(this.clients.values()).map(c => ({
        id: c.id,
        ip: c.ip,
        connectedAt: c.connectedAt,
        subscriptions: Array.from(c.subscriptions),
      })),
    };
  }

  destroy() {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    if (this.wss) this.wss.close();
  }
}

module.exports = new WSManager();
