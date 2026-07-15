import { AlertTriangle, AlertCircle, CheckCircle, Info, X } from 'lucide-react';
import { formatDate } from '../../utils/format';

const LEVEL_CONFIG = {
  critical: { color: '#FF4757', bg: 'rgba(255,71,87,0.08)', border: 'rgba(255,71,87,0.25)', Icon: AlertCircle },
  warning:  { color: '#FFD43B', bg: 'rgba(255,212,59,0.06)', border: 'rgba(255,212,59,0.2)', Icon: AlertTriangle },
  info:     { color: '#388BFD', bg: 'rgba(56,139,253,0.06)', border: 'rgba(56,139,253,0.2)', Icon: Info },
  ok:       { color: '#00FF87', bg: 'rgba(0,255,135,0.05)', border: 'rgba(0,255,135,0.15)', Icon: CheckCircle },
};

export function AlertItem({ alert, onDismiss }) {
  const cfg = LEVEL_CONFIG[alert.level] || LEVEL_CONFIG.info;
  const { Icon } = cfg;

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '10px 12px', borderRadius: 8,
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      fontFamily: 'JetBrains Mono',
    }}>
      <Icon size={14} color={cfg.color} style={{ flexShrink: 0, marginTop: 1 }}/>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, color: '#E6EDF3', lineHeight: 1.4, wordBreak: 'break-word' }}>
          {alert.message}
        </div>
        <div style={{ fontSize: 10, color: '#484F58', marginTop: 3 }}>
          {alert.category?.toUpperCase()} · {formatDate(alert.ts)}
          {alert.value !== undefined && <span style={{ color: cfg.color, marginLeft: 8 }}>{typeof alert.value === 'number' ? alert.value.toFixed(1) : alert.value}</span>}
        </div>
      </div>
      {onDismiss && (
        <button onClick={() => onDismiss(alert.id)} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#484F58', padding: 2, flexShrink: 0,
        }}>
          <X size={12}/>
        </button>
      )}
    </div>
  );
}

export function AlertPanel({ alerts, maxShow = 8, onDismiss, onClearAll }) {
  const shown = alerts.slice(0, maxShow);
  const critCount = alerts.filter(a => a.level === 'critical').length;
  const warnCount = alerts.filter(a => a.level === 'warning').length;

  return (
    <div style={{
      background: '#1C2128', border: '1px solid #30363D',
      borderRadius: 12, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 600, color: '#E6EDF3' }}>
            Alertas &amp; Eventos
          </span>
          {critCount > 0 && (
            <span style={{ background: 'rgba(255,71,87,0.15)', color: '#FF4757', border: '1px solid rgba(255,71,87,0.3)', borderRadius: 10, padding: '1px 8px', fontSize: 10, fontFamily: 'JetBrains Mono' }}>
              {critCount} crítica{critCount !== 1 ? 's' : ''}
            </span>
          )}
          {warnCount > 0 && (
            <span style={{ background: 'rgba(255,212,59,0.1)', color: '#FFD43B', border: '1px solid rgba(255,212,59,0.25)', borderRadius: 10, padding: '1px 8px', fontSize: 10, fontFamily: 'JetBrains Mono' }}>
              {warnCount} advertencia{warnCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        {onClearAll && alerts.length > 0 && (
          <button onClick={onClearAll} style={{
            background: 'none', border: '1px solid #30363D',
            color: '#8B949E', cursor: 'pointer', borderRadius: 6,
            padding: '3px 10px', fontFamily: 'JetBrains Mono', fontSize: 10,
          }}>
            Limpiar
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {shown.length === 0 ? (
          <AlertItem alert={{ level: 'ok', message: 'Sin alertas activas — todo funciona correctamente', ts: Date.now(), category: 'system' }}/>
        ) : (
          shown.map(a => <AlertItem key={a.id || a.ts} alert={a} onDismiss={onDismiss}/>)
        )}
        {alerts.length > maxShow && (
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#484F58', textAlign: 'center', marginTop: 4 }}>
            +{alerts.length - maxShow} alertas más — ve a la página de Alertas
          </div>
        )}
      </div>
    </div>
  );
}
