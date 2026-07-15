/**
 * Format bytes to human-readable string
 * @param {number} bytes
 * @param {number} decimals
 */
export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

/**
 * Format uptime seconds to human-readable string
 * @param {number} seconds
 */
export function formatUptime(seconds) {
  if (!seconds) return '—';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${Math.floor(seconds % 60)}s`;
}

/**
 * Format a number as a percentage string
 * @param {number} value
 * @param {number} decimals
 */
export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined) return '—';
  return `${parseFloat(value.toFixed(decimals))}%`;
}

/**
 * Format network speed (Mb/s)
 * @param {number} mbps
 */
export function formatSpeed(mbps) {
  if (!mbps && mbps !== 0) return '—';
  if (mbps >= 1000) return `${(mbps / 1000).toFixed(2)} Gb/s`;
  if (mbps >= 1) return `${mbps.toFixed(2)} Mb/s`;
  return `${(mbps * 1000).toFixed(0)} Kb/s`;
}

/**
 * Get color based on percentage threshold
 * @param {number} pct 0-100
 */
export function thresholdColor(pct) {
  if (pct >= 90) return 'var(--red)';
  if (pct >= 75) return 'var(--yellow)';
  return 'var(--green)';
}

/**
 * Format date/time for display
 * @param {number|Date} ts
 */
export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('es-MX', { hour12: false });
}

export function formatDateTime(ts) {
  return new Date(ts).toLocaleString('es-MX', { hour12: false });
}
