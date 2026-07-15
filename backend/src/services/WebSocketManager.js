import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger.js';

export class WebSocketManager {
  constructor(wss) {
    this.wss = wss;
    this.clients = new Map();
    this._setup();
  }

  _setup() {
    this.wss.on('connection', (ws, req) => {
      const id = uuidv4();
      const ip = req.socket.remoteAddress;
      this.clients.set(id, { ws, ip, connectedAt: Date.now(), subscriptions: ['metrics', 'alerts'] });
      logger.info(`WS client connected: ${id} (${ip}). Total: ${this.clients.size}`);

      ws.send(JSON.stringify({ type: 'connected', data: { id, message: 'NetMonitor WebSocket ready' } }));

      ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(raw.toString());
          if (msg.type === 'subscribe' && Array.isArray(msg.channels)) {
            const client = this.clients.get(id);
            if (client) client.subscriptions = msg.channels;
          }
          if (msg.type === 'ping') ws.send(JSON.stringify({ type: 'pong', ts: Date.now() }));
        } catch (_) {}
      });

      ws.on('close', () => {
        this.clients.delete(id);
        logger.info(`WS client disconnected: ${id}. Total: ${this.clients.size}`);
      });

      ws.on('error', (err) => logger.error(`WS error for ${id}:`, err.message));
    });
  }

  broadcast(message, channel = null) {
    const payload = JSON.stringify(message);
    let sent = 0;
    this.clients.forEach(({ ws, subscriptions }) => {
      if (ws.readyState === 1) {
        if (!channel || subscriptions.includes(channel)) {
          ws.send(payload);
          sent++;
        }
      }
    });
    return sent;
  }

  getStats() {
    return { connected: this.clients.size, clients: [...this.clients.entries()].map(([id, c]) => ({ id, ip: c.ip, connectedAt: c.connectedAt })) };
  }
}
