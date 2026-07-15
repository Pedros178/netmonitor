export default function SettingsPage() {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="section-head"><span className="label">Configuración</span></div>
      <div className="card">
        <div className="section-head"><span className="label">Conexión</span></div>
        {[['API URL','http://localhost:3001'],['WebSocket URL','ws://localhost:3001/ws'],['Intervalo de actualización','1000 ms']].map(([k,v])=>(
          <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
            <span style={{color:'var(--text-3)',fontSize:13}}>{k}</span>
            <span className="mono" style={{color:'var(--cyan)',fontSize:13}}>{v}</span>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="section-head"><span className="label">Umbrales de Alerta</span></div>
        {[
          ['CPU — Advertencia','75%','var(--yellow)'],['CPU — Crítico','90%','var(--red)'],
          ['RAM — Advertencia','80%','var(--yellow)'],['RAM — Crítico','90%','var(--red)'],
          ['Disco — Advertencia','85%','var(--yellow)'],['Disco — Crítico','95%','var(--red)'],
        ].map(([k,v,c])=>(
          <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
            <span style={{color:'var(--text-3)',fontSize:13}}>{k}</span>
            <span className="mono" style={{color:c,fontSize:13}}>{v}</span>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="section-head"><span className="label">Acerca de</span></div>
        {[['Versión','1.0.0'],['Backend','Node.js + Express + WebSocket'],['Frontend','React + Recharts + Vite'],['Datos','systeminformation (datos reales)'],['Institución','Tecnológico Nacional de México'],['Repositorio','github.com/usuario/netmonitor']].map(([k,v])=>(
          <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
            <span style={{color:'var(--text-3)',fontSize:13}}>{k}</span>
            <span className="mono" style={{color:'var(--text-1)',fontSize:13}}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
