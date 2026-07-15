import { useMetrics } from '../contexts/MetricsContext.jsx';
import RealtimeChart from '../components/charts/RealtimeChart.jsx';

function bytes(b) { if (!b) return '0 B'; const k=1024,s=['B','KB','MB','GB','TB']; const i=Math.floor(Math.log(b)/Math.log(k)); return `${(b/Math.pow(k,i)).toFixed(2)} ${s[i]}`; }

export default function NetworkPage() {
  const { current, history } = useMetrics();
  const net = current?.network;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="section-head"><span className="label">Monitor de Red</span></div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {[
          { label:'Descarga', value:(net?.download??0).toFixed(2), unit:'Mb/s', color:'var(--yellow)' },
          { label:'Subida',   value:(net?.upload??0).toFixed(2),   unit:'Mb/s', color:'var(--blue)' },
          { label:'Total Rx', value:bytes(net?.totalRx), unit:'',  color:'var(--green)' },
          { label:'Total Tx', value:bytes(net?.totalTx), unit:'',  color:'var(--cyan)' },
        ].map(m => (
          <div key={m.label} className="card" style={{ textAlign:'center' }}>
            <div className="label" style={{ marginBottom:8 }}>{m.label}</div>
            <div className="mono" style={{ fontSize:28, fontWeight:700, color:m.color }}>{m.value}<span style={{ fontSize:14, opacity:0.6 }}> {m.unit}</span></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="section-head"><span className="label">Tráfico en Tiempo Real</span><span className="badge badge-green"><span className="pulse"/>EN VIVO</span></div>
        <RealtimeChart data={history} series={[{key:'netRx',label:'↓ Descarga',color:'var(--yellow)'},{key:'netTx',label:'↑ Subida',color:'var(--blue)'}]} height={240} yDomain={[0,'auto']} unit=" Mb/s" />
      </div>

      <div className="card">
        <div className="section-head"><span className="label">Interfaz: {net?.iface || '—'}</span></div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          {[
            ['Interfaz', net?.iface||'—'], ['Descarga actual', `${(net?.download??0).toFixed(3)} Mb/s`],
            ['Subida actual', `${(net?.upload??0).toFixed(3)} Mb/s`], ['Total recibido', bytes(net?.totalRx)],
            ['Total enviado', bytes(net?.totalTx)],
          ].map(([k,v]) => (
            <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
              <span style={{ color:'var(--text-3)', fontSize:12 }}>{k}</span>
              <span className="mono" style={{ color:'var(--text-1)', fontSize:12 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
