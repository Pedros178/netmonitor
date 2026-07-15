import { useEffect, useRef, useCallback, useState } from 'react';

const WS_URL = import.meta.env.VITE_WS_URL || `ws://${window.location.hostname}:3001/ws`;
const RECONNECT_DELAY = 3000;
const MAX_RECONNECT = 10;

export function useWebSocket(onMessage) {
  const ws = useRef(null);
  const reconnectCount = useRef(0);
  const reconnectTimer = useRef(null);
  const onMessageRef = useRef(onMessage);
  const [status, setStatus] = useState('disconnected'); // connecting | connected | disconnected | error

  onMessageRef.current = onMessage;

  const connect = useCallback(() => {
    if (ws.current?.readyState === WebSocket.OPEN) return;
    setStatus('connecting');

    try {
      ws.current = new WebSocket(WS_URL);

      ws.current.onopen = () => {
        reconnectCount.current = 0;
        setStatus('connected');
        console.log('[WS] Connected to NetMonitor server');
      };

      ws.current.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          onMessageRef.current?.(msg);
        } catch (e) {
          console.warn('[WS] Parse error', e);
        }
      };

      ws.current.onerror = () => {
        setStatus('error');
      };

      ws.current.onclose = () => {
        setStatus('disconnected');
        if (reconnectCount.current < MAX_RECONNECT) {
          reconnectCount.current++;
          const delay = RECONNECT_DELAY * Math.min(reconnectCount.current, 3);
          console.log(`[WS] Reconnecting in ${delay}ms (attempt ${reconnectCount.current})`);
          reconnectTimer.current = setTimeout(connect, delay);
        }
      };
    } catch (e) {
      setStatus('error');
    }
  }, []);

  const send = useCallback((msg) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(msg));
    }
  }, []);

  const disconnect = useCallback(() => {
    clearTimeout(reconnectTimer.current);
    reconnectCount.current = MAX_RECONNECT; // prevent auto-reconnect
    ws.current?.close();
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      ws.current?.close();
    };
  }, [connect]);

  return { status, send, reconnect: connect, disconnect };
}
