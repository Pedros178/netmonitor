import { createContext, useContext, useState, useCallback } from 'react';

const AlertsContext = createContext(null);

export function AlertsProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, warning: 0, unacknowledged: 0 });

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch('/api/alerts');
      const json = await res.json();
      if (json.success) {
        setAlerts(json.data.alerts);
        setStats(json.data.stats);
      }
    } catch (_) {}
  }, []);

  const acknowledge = useCallback(async (id) => {
    await fetch(`/api/alerts/${id}/acknowledge`, { method: 'PATCH' });
    fetchAlerts();
  }, [fetchAlerts]);

  const acknowledgeAll = useCallback(async () => {
    await fetch('/api/alerts/acknowledge-all', { method: 'PATCH' });
    fetchAlerts();
  }, [fetchAlerts]);

  const clear = useCallback(async () => {
    await fetch('/api/alerts/clear', { method: 'DELETE' });
    setAlerts([]);
    setStats({ total: 0, critical: 0, warning: 0, unacknowledged: 0 });
  }, []);

  return (
    <AlertsContext.Provider value={{ alerts, stats, fetchAlerts, acknowledge, acknowledgeAll, clear }}>
      {children}
    </AlertsContext.Provider>
  );
}

export function useAlerts() {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error('useAlerts must be inside AlertsProvider');
  return ctx;
}
