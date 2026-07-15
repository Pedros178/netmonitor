import { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown, RefreshCw } from 'lucide-react';
import { api } from '../../utils/api';

function SortHeader({ label, sortKey, current, onSort }) {
  const isActive = current.key === sortKey;
  return (
    <th style={{
      textAlign: 'left', padding: '0 8px 10px', fontFamily: 'JetBrains Mono',
      fontSize: 10, textTransform: 'uppercase', letterSpacing: 1,
      color: isActive ? '#00FF87' : '#484F58', fontWeight: 500,
      borderBottom: '1px solid #30363D', cursor: 'pointer', userSelect: 'none',
      whiteSpace: 'nowrap',
    }} onClick={() => onSort(sortKey)}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {label}
        {isActive && (current.dir === 'desc' ? <ArrowDown size={10}/> : <ArrowUp size={10}/>)}
      </span>
    </th>
  );
}

export function ProcessesTable({ compact = false }) {
  const [processes, setProcesses] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState({ key: 'cpu', dir: 'desc' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getProcesses(compact ? 10 : 25, sort.key);
      setProcesses(res.data.list || []);
      setTotal(res.data.total || 0);
    } catch (e) { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t); }, [sort.key]);

  const onSort = (key) => {
    setSort(prev => ({ key, dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc' }));
  };

  const sorted = [...processes].sort((a, b) => {
    const v = (sort.dir === 'desc' ? b[sort.key] - a[sort.key] : a[sort.key] - b[sort.key]);
    return v;
  });

  return (
    <div style={{
      background: '#1C2128', border: '1px solid #30363D',
      borderRadius: 12, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 600, color: '#E6EDF3' }}>
            {compact ? 'Top Procesos' : 'Procesos del Sistema'}
          </span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#8B949E',
            background: '#21262D', padding: '2px 8px', borderRadius: 10 }}>
            {total} totales
          </span>
        </div>
        <button onClick={load} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: loading ? '#00FF87' : '#8B949E', padding: 4,
        }}>
          <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }}/>
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <SortHeader label="PID"     sortKey="pid"  current={sort} onSort={onSort}/>
              <SortHeader label="Proceso" sortKey="name" current={sort} onSort={onSort}/>
              <SortHeader label="CPU %"   sortKey="cpu"  current={sort} onSort={onSort}/>
              <SortHeader label="RAM %"   sortKey="mem"  current={sort} onSort={onSort}/>
              {!compact && <th style={{ textAlign: 'left', padding: '0 8px 10px', fontFamily: 'JetBrains Mono', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#484F58', borderBottom: '1px solid #30363D' }}>ESTADO</th>}
              {!compact && <th style={{ textAlign: 'left', padding: '0 8px 10px', fontFamily: 'JetBrains Mono', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#484F58', borderBottom: '1px solid #30363D' }}>USUARIO</th>}
            </tr>
          </thead>
          <tbody>
            {sorted.map(p => (
              <tr key={p.pid}
                style={{ cursor: 'default' }}
                onMouseEnter={e => e.currentTarget.style.background = '#21262D'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '7px 8px', fontFamily: 'JetBrains Mono', fontSize: 11, color: '#484F58', borderBottom: '1px solid rgba(48,54,61,0.4)' }}>{p.pid}</td>
                <td style={{ padding: '7px 8px', fontFamily: 'JetBrains Mono', fontSize: 11, color: '#E6EDF3', borderBottom: '1px solid rgba(48,54,61,0.4)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</td>
                <td style={{ padding: '7px 8px', borderBottom: '1px solid rgba(48,54,61,0.4)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ flex: 1, height: 4, background: '#21262D', borderRadius: 2, minWidth: 40 }}>
                      <div style={{ height: '100%', width: `${Math.min(p.cpu, 100)}%`, background: p.cpu > 50 ? '#FF4757' : '#00FF87', borderRadius: 2, transition: 'width 0.5s' }}/>
                    </div>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: p.cpu > 50 ? '#FF4757' : '#00FF87', minWidth: 36, textAlign: 'right' }}>{p.cpu.toFixed(1)}%</span>
                  </div>
                </td>
                <td style={{ padding: '7px 8px', borderBottom: '1px solid rgba(48,54,61,0.4)' }}>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: p.mem > 20 ? '#FFD43B' : '#00D4FF' }}>{p.mem.toFixed(1)}%</span>
                </td>
                {!compact && <td style={{ padding: '7px 8px', borderBottom: '1px solid rgba(48,54,61,0.4)' }}>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: p.state === 'running' ? '#00FF87' : '#484F58', background: p.state === 'running' ? 'rgba(0,255,135,0.1)' : '#21262D', padding: '1px 6px', borderRadius: 4 }}>{p.state}</span>
                </td>}
                {!compact && <td style={{ padding: '7px 8px', borderBottom: '1px solid rgba(48,54,61,0.4)', fontFamily: 'JetBrains Mono', fontSize: 10, color: '#484F58' }}>{p.user || '—'}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
