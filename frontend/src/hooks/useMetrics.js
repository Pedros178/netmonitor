import { useState, useCallback, useRef } from 'react';

const MAX_HISTORY = 120;

const initHistory = () => ({
  cpu: [], ram: [], netRx: [], netTx: [], diskRead: [], diskWrite: [],
});

export function useMetrics() {
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState(initHistory());
  const [alerts, setAlerts] = useState([]);
  const [systemInfo, setSystemInfo] = useState(null);
  const [wsStats, setWsStats] = useState({ connected: 0 });

  const historyRef = useRef(initHistory());

  const pushHistory = useCallback((key, point) => {
    historyRef.current[key].push(point);
    if (historyRef.current[key].length > MAX_HISTORY)
      historyRef.current[key].shift();
  }, []);

  const handleMessage = useCallback((msg) => {
    switch (msg.type) {
      case 'connected': {
        // Seed history from server
        const h = msg.payload.history || {};
        Object.keys(h).forEach(k => {
          if (historyRef.current[k] !== undefined) {
            historyRef.current[k] = h[k].slice(-MAX_HISTORY);
          }
        });
        setHistory({ ...historyRef.current });
        setAlerts(msg.payload.alerts || []);
        break;
      }
      case 'metrics': {
        const m = msg.payload;
        setMetrics(m);
        // Push to history
        const ts = m.ts;
        pushHistory('cpu',       { ts, v: m.cpu.percent });
        pushHistory('ram',       { ts, v: m.ram.percent });
        pushHistory('netRx',     { ts, v: m.net.rxMbps });
        pushHistory('netTx',     { ts, v: m.net.txMbps });
        pushHistory('diskRead',  { ts, v: m.disk.readMBs });
        pushHistory('diskWrite', { ts, v: m.disk.writeMBs });
        setHistory({ ...historyRef.current });
        break;
      }
      case 'alert': {
        setAlerts(prev => [msg.payload, ...prev].slice(0, 50));
        break;
      }
      case 'history': {
        const h = msg.payload || {};
        Object.keys(h).forEach(k => {
          if (historyRef.current[k] !== undefined) {
            historyRef.current[k] = h[k].slice(-MAX_HISTORY);
          }
        });
        setHistory({ ...historyRef.current });
        break;
      }
      case 'alerts_list': {
        setAlerts(msg.payload || []);
        break;
      }
      default:
        break;
    }
  }, [pushHistory]);

  return { metrics, history, alerts, systemInfo, setSystemInfo, wsStats, setWsStats, handleMessage };
}
