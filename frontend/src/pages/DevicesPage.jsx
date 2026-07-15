import { useState, useEffect } from 'react';

export default function DevicesPage() {
  const [data, setData] = useState(null);
  const [info, setInfo] = useState(null);

  useEffect(() => {
    Promise.all([fetch('/api/devices').then(r=>r.json()), fetch('/api/devices/info').then(r=>r.json())])
      .then(([d,i]) => { if(d.success) setData(d.data); if(i.success) setInfo(i.data); });
  }, []);

  const bytes = b => { if(!b) return '0 B'; const k=1024,s=['B','KB','MB','GB','TB']; const i=Math.floor(Math.log(b)/Math.log(k)); return `${(b/Math.pow(k,i)).toFixed(1)} ${s[i]}`; };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="section-head"><span className="label">Equipos en Red</span><span className="badge badge-green">{data?.online||0} Online</span></div>

      {(data?.devices||[]).map(d => (
        <div key={d.id} className="card">
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
            <div style={{ width:44,height:44,background:'var(--green-a10)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22 }}>🖥️</div>
            <div>
              <div style={{ fontWeight:700, fontSize:16, color:'var(--text-1)' }}>{d.name}</div>
              <div style={{ fontSize:12, color:'var(--text-3)' }}>IP: {d.ip} · MAC: {d.mac}</div>
            </div>
            <div style={{ marginLeft:'auto' }}>
              <span className={`badge badge-${d.status==='online'?'green':'red'}`}><span className="pulse"/>{d.status.toUpperCase()}</span>
            </div>
          </div>
          {d.ifaces && (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:10 }}>
              {d.ifaces.filter(i=>i.ip4).map(iface => (
                <div key={iface.name} style={{ background:'var(--bg-2)', padding:'10px 14px', borderRadius:8, border:'1px solid var(--border)' }}>
                  <div className="label" style={{ marginBottom:6 }}>{iface.name}</div>
                  <div className="mono" style={{ fontSize:12, color:'var(--green)' }}>{iface.ip4}</div>
                  {iface.ip6 && <div className="mono" style={{ fontSize:10, color:'var(--text-4)' }}>{iface.ip6?.substring(0,30)}...</div>}
                  {iface.mac && <div className="mono" style={{ fontSize:10, color:'var(--text-4)' }}>MAC: {iface.mac}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {info && (
        <div className="card">
          <div className="section-head"><span className="label">Información del Sistema</span></div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            {[
              ['Sistema Operativo', `${info.os?.distro} ${info.os?.release}`],
              ['Kernel', info.os?.kernel],
              ['Hostname', info.os?.hostname],
              ['Arquitectura', info.os?.arch],
              ['CPU', `${info.cpu?.manufacturer} ${info.cpu?.brand}`],
              ['Velocidad CPU', `${info.cpu?.speed} GHz`],
              ['Núcleos', `${info.cpu?.cores} lógicos / ${info.cpu?.physicalCores} físicos`],
              ['RAM Total', bytes(info.ram?.total)],
              ['Fabricante', info.system?.manufacturer],
              ['Modelo', info.system?.model],
              ['BIOS', `${info.bios?.vendor||'—'} ${info.bios?.version||''}`],
            ].map(([k,v]) => (
              <div key={k} style={{ display:'flex', flexDirection:'column', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <span className="label">{k}</span>
                <span className="mono" style={{ color:'var(--text-1)', fontSize:13, marginTop:2 }}>{v||'—'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
