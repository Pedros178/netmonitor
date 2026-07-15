import { useEffect } from 'react';
import { useAlerts } from '../contexts/AlertsContext.jsx';

export default function AlertsPage() {
  const { alerts, stats, fetchAlerts, acknowledge, acknowledgeAll, clear } = useAlerts();

  useEffect(() => { fetchAlerts(); const id = setInterval(fetchAlerts, 5000); return () => clearInterval(id); }, [fetchAlerts]);

  const fmt = ts => new Date(ts).toLocaleString('es-MX', { hour12:false });

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="section-head">
        <span className="label">Centro de Alertas</span>
        <div style={{ display:'flex', gap:8 }}>
          <span className="badge badge-red">Críticas: {stats.critical}</span>
          <span className="badge badge-yellow">Advertencias: {stats.warning}</span>
          <span className="badge badge-cyan">Sin leer: {stats.unacknowledged}</span>
        </div>
      </div>

      <div style={{ display:'flex', gap:8 }}>
        <button className="btn btn-ghost" onClick={acknowledgeAll}>✓ Marcar todas como leídas</button>
        <button className="btn btn-red" onClick={clear}>🗑 Limpiar historial</button>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {alerts.length === 0 && (
          <div className="card" style={{ textAlign:'center', padding:40, color:'var(--text-4)' }}>
            Sin alertas registradas
          </div>
        )}
        {alerts.map(a => (
          <div key={a.id} className="card" style={{
            borderColor: a.severity==='critical'?'rgba(255,82,82,0.4)':'rgba(255,215,64,0.3)',
            background: a.severity==='critical'?'rgba(255,82,82,0.05)':'rgba(255,215,64,0.04)',
            opacity: a.acknowledged ? 0.55 : 1,
          }}>
            <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
              <span style={{ fontSize:20 }}>{a.severity==='critical'?'🔴':'🟡'}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, color:'var(--text-1)', marginBottom:4 }}>{a.message}</div>
                <div style={{ fontSize:11, color:'var(--text-4)' }}>
                  {fmt(a.timestamp)} · {a.metric?.toUpperCase()} · {a.acknowledged ? 'Leída' : 'Sin leer'}
                </div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <span className={`badge badge-${a.severity==='critical'?'red':'yellow'}`}>{a.severity}</span>
                {!a.acknowledged && (
                  <button className="btn btn-ghost btn-icon" onClick={() => acknowledge(a.id)} title="Marcar como leída">✓</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
