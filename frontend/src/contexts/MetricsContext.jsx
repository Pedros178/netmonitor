import { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react';

const MetricsContext = createContext(null);

const MAX_HISTORY = 120;

const initialState = {
  current: null,
  history: { cpu: [], ram: [], netRx: [], netTx: [], diskRead: [], diskWrite: [] },
  wsStatus: 'connecting', // connecting | connected | disconnected
  lastUpdate: null,
  error: null,
};

function metricsReducer(state, action) {
  switch (action.type) {
    case 'SET_WS_STATUS':
      return { ...state, wsStatus: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'UPDATE_METRICS': {
      const m = action.payload;
      const push = (arr, val) => {
        const next = [...arr, { ts: m.timestamp, v: val }];
        return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next;
      };
      return {
        ...state,
        current: m,
        lastUpdate: Date.now(),
        error: null,
        history: {
          cpu:       push(state.history.cpu,       m.cpu?.usage       ?? 0),
          ram:       push(state.history.ram,       m.ram?.percent     ?? 0),
          netRx:     push(state.history.netRx,     m.network?.download?? 0),
          netTx:     push(state.history.netTx,     m.network?.upload  ?? 0),
          diskRead:  push(state.history.diskRead,  m.disk?.readSpeed  ?? 0),
          diskWrite: push(state.history.diskWrite, m.disk?.writeSpeed ?? 0),
        },
      };
    }
    default: return state;
  }
}

export function MetricsProvider({ children }) {
  const [state, dispatch] = useReducer(metricsReducer, initialState);
  const wsRef = useRef(null);
  const retryRef = useRef(null);
  const retryCount = useRef(0);

  const connect = useCallback(() => {
    const wsUrl = import.meta.env.VITE_WS_URL || `ws://${window.location.hostname}:3001/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      dispatch({ type: 'SET_WS_STATUS', payload: 'connected' });
      retryCount.current = 0;
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'metrics') dispatch({ type: 'UPDATE_METRICS', payload: msg.data });
      } catch (_) {}
    };

    ws.onclose = () => {
      dispatch({ type: 'SET_WS_STATUS', payload: 'disconnected' });
      const delay = Math.min(1000 * 2 ** retryCount.current, 30000);
      retryCount.current++;
      retryRef.current = setTimeout(connect, delay);
    };

    ws.onerror = () => {
      dispatch({ type: 'SET_ERROR', payload: 'WebSocket connection error' });
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(retryRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return (
    <MetricsContext.Provider value={{ ...state, dispatch }}>
      {children}
    </MetricsContext.Provider>
  );
}

export function useMetrics() {
  const ctx = useContext(MetricsContext);
  if (!ctx) throw new Error('useMetrics must be inside MetricsProvider');
  return ctx;
}
