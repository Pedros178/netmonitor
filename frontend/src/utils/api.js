const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || `HTTP ${res.status}`);
  return json;
}

export const api = {
  // Metrics
  getCurrentMetrics: ()       => request('/api/metrics/current'),
  getCPU:            ()       => request('/api/metrics/cpu'),
  getRAM:            ()       => request('/api/metrics/ram'),
  getDisk:           ()       => request('/api/metrics/disk'),
  getNetwork:        ()       => request('/api/metrics/network'),
  getProcesses:      (opts={})=> request(`/api/metrics/processes?limit=${opts.limit||50}&sort=${opts.sort||'cpu'}`),

  // Devices
  getDevices:        ()       => request('/api/devices'),
  getDeviceInfo:     ()       => request('/api/devices/info'),

  // Alerts
  getAlerts:         (f={})   => request(`/api/alerts?${new URLSearchParams(f)}`),
  acknowledgeAlert:  (id)     => request(`/api/alerts/${id}/acknowledge`, { method: 'PATCH' }),
  acknowledgeAll:    ()       => request('/api/alerts/acknowledge-all', { method: 'PATCH' }),
  clearAlerts:       ()       => request('/api/alerts/clear', { method: 'DELETE' }),

  // Stats
  getSummary:        ()       => request('/api/stats/summary'),
  getHistory:        ()       => request('/api/stats/history'),

  // Health
  health:            ()       => request('/health'),
};

export default api;
