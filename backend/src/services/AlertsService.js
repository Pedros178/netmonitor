import { v4 as uuidv4 } from 'uuid';

const THRESHOLDS = {
  cpu: { warn: 75, critical: 90 },
  ram: { warn: 80, critical: 90 },
  disk: { warn: 85, critical: 95 },
};

const COOLDOWN_MS = 60_000;

export class AlertsService {
  constructor() {
    this.alerts = [];
    this.maxAlerts = 200;
    this.cooldowns = {};
  }

  evaluate({ cpuUsage, ramPercent, diskPercent }) {
    this._check('cpu', cpuUsage, 'CPU Usage', '%');
    this._check('ram', ramPercent, 'RAM Usage', '%');
    this._check('disk', diskPercent, 'Disk Usage', '%');
  }

  _check(metric, value, label, unit) {
    const t = THRESHOLDS[metric];
    const now = Date.now();
    const cooldownKey = `${metric}`;

    if (this.cooldowns[cooldownKey] && now - this.cooldowns[cooldownKey] < COOLDOWN_MS) return;

    let severity = null;
    let message = null;

    if (value >= t.critical) {
      severity = 'critical';
      message = `${label} is at ${value.toFixed(1)}${unit} — CRITICAL threshold exceeded`;
    } else if (value >= t.warn) {
      severity = 'warning';
      message = `${label} is at ${value.toFixed(1)}${unit} — above warning threshold`;
    }

    if (severity) {
      this.cooldowns[cooldownKey] = now;
      this._add(severity, metric, message, value);
    }
  }

  _add(severity, metric, message, value) {
    const alert = { id: uuidv4(), severity, metric, message, value, timestamp: Date.now(), acknowledged: false };
    this.alerts.unshift(alert);
    if (this.alerts.length > this.maxAlerts) this.alerts.pop();
    return alert;
  }

  addCustom(severity, metric, message) {
    return this._add(severity, metric, message, null);
  }

  getAll(filters = {}) {
    let result = [...this.alerts];
    if (filters.severity) result = result.filter(a => a.severity === filters.severity);
    if (filters.metric) result = result.filter(a => a.metric === filters.metric);
    if (filters.unacknowledged) result = result.filter(a => !a.acknowledged);
    return result;
  }

  acknowledge(id) {
    const alert = this.alerts.find(a => a.id === id);
    if (alert) { alert.acknowledged = true; return true; }
    return false;
  }

  acknowledgeAll() {
    this.alerts.forEach(a => a.acknowledged = true);
    return this.alerts.length;
  }

  clear() {
    this.alerts = [];
  }

  getStats() {
    return {
      total: this.alerts.length,
      critical: this.alerts.filter(a => a.severity === 'critical').length,
      warning: this.alerts.filter(a => a.severity === 'warning').length,
      unacknowledged: this.alerts.filter(a => !a.acknowledged).length,
    };
  }
}
