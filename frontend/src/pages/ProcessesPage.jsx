import { useState, useEffect, useCallback } from 'react';
import styles from './ProcessesPage.module.css';

export default function ProcessesPage() {
  const [procs, setProcs] = useState(null);
  const [sort, setSort] = useState('cpu');
  const [search, setSearch] = useState('');

  const fetchProcs = useCallback(async () => {
    try {
      const r = await fetch(`/api/metrics/processes?limit=50&sort=${sort}`);
      const j = await r.json();
      if (j.success) setProcs(j.data);
    } catch (_) {}
  }, [sort]);

  useEffect(() => { fetchProcs(); const id = setInterval(fetchProcs, 2000); return () => clearInterval(id); }, [fetchProcs]);

  const filtered = (procs?.list || []).filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="section-head">
        <span className="label">Administrador de Procesos</span>
        <div style={{ display:'flex', gap:8 }}>
          {procs && <>
            <span className="badge badge-green">Total: {procs.total}</span>
            <span className="badge badge-cyan">Activos: {procs.running}</span>
          </>}
        </div>
      </div>
      <div className="card">
        <div className={styles.toolbar}>
          <input className={styles.search} placeholder="Buscar proceso..." value={search} onChange={e => setSearch(e.target.value)} />
          <div className={styles.sortBtns}>
            {['cpu','mem'].map(s => (
              <button key={s} className={`btn ${sort===s?'btn-green':'btn-ghost'}`} onClick={() => setSort(s)}>
                Ordenar por {s.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <table className={styles.table}>
          <thead>
            <tr>{['PID','Nombre','CPU %','Mem %','Estado'].map(h => <th key={h} className="label">{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.pid}>
                <td className="mono" style={{ color:'var(--text-4)' }}>{p.pid}</td>
                <td style={{ color:'var(--text-1)', fontWeight:500 }}>{p.name}</td>
                <td className="mono" style={{ color: p.cpu>50?'var(--red)':p.cpu>20?'var(--yellow)':'var(--green)' }}>{p.cpu.toFixed(1)}%</td>
                <td className="mono" style={{ color:'var(--cyan)' }}>{p.mem.toFixed(1)}%</td>
                <td><span className={`badge badge-${p.state==='running'?'green':'blue'}`}>{p.state}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
