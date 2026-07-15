import { useMetrics } from '../contexts/MetricsContext.jsx';
import MetricCard from '../components/metrics/MetricCard.jsx';
import RealtimeChart from '../components/charts/RealtimeChart.jsx';
import styles from './Dashboard.module.css';

function bytes(b) {
  if (!b) return '0 B';
  const k = 1024, s = ['B','KB','MB','GB','TB'];
  const i = Math.floor(Math.log(b) / Math.log(k));
  return `${(b/Math.pow(k,i)).toFixed(1)} ${s[i]}`;
}

function uptimeFmt(s) {
  if (!s) return '—';
  const d = Math.floor(s/86400), h = Math.floor((s%86400)/3600), m = Math.floor((s%3600)/60);
  return d > 0 ? `${d}d ${h}h ${m}m` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function Dashboard() {
  const { current, history, wsStatus, lastUpdate } = useMetrics();

  const cpu  = current?.cpu?.usage  ?? 0;
  const ram  = current?.ram?.percent ?? 0;
  const disk = current?.disk?.percent ?? 0;
  const dl   = current?.network?.download ?? 0;
  const ul   = current?.network?.upload   ?? 0;
  const ramUsed  = bytes(current?.ram?.used);
  const ramTotal = bytes(current?.ram?.total);
  const diskUsed = bytes(current?.disk?.used);
  const diskTotal = bytes(current?.disk?.total);

  return (
    <div>
      {/* Status bar */}
      <div className={styles.statusBar}>
        <div className={styles.statusLeft}>
          <span className="label">Dashboard</span>
          {current?.os && (
            <span className={styles.osInfo}>
              {current.os.distro} {current.os.release} · {current.os.arch} ·
              Uptime: <strong>{uptimeFmt(current.os.uptime)}</strong>
            </span>
          )}
        </div>
        <div className={styles.statusRight}>
          {lastUpdate && (
            <span className={styles.updated + ' mono'}>
              Actualizado: {new Date(lastUpdate).toLocaleTimeString('es-MX', { hour12: false })}
            </span>
          )}
          <span className={`badge badge-${wsStatus === 'connected' ? 'green' : wsStatus === 'connecting' ? 'yellow' : 'red'}`}>
            <span className="pulse" /> {wsStatus === 'connected' ? 'EN VIVO' : 'OFFLINE'}
          </span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className={styles.metricsGrid}>
        <MetricCard
          label="CPU" value={cpu} unit="%" percent={cpu}
          color="var(--green)" icon="⚡"
          subtext={current?.cpu?.temperature ? `Temp: ${current.cpu.temperature.toFixed(1)}°C · ${current?.cpu?.cores?.length || 0} núcleos` : `${current?.cpu?.cores?.length || 0} núcleos`}
        />
        <MetricCard
          label="RAM" value={ram} unit="%" percent={ram}
          color="var(--cyan)" icon="🧠"
          subtext={`${ramUsed} / ${ramTotal} usados`}
        />
        <MetricCard
          label="Disco" value={disk} unit="%" percent={disk}
          color="var(--purple)" icon="💾"
          subtext={`${diskUsed} / ${diskTotal} usados`}
        />
        <MetricCard
          label="Red ↓↑" value={(dl + ul).toFixed(1)} unit="Mb/s" percent={Math.min(100,(dl+ul))}
          color="var(--yellow)" icon="🌐"
          subtext={`↓ ${dl.toFixed(2)} · ↑ ${ul.toFixed(2)} Mb/s`}
        />
      </div>

      {/* Charts Row 1 */}
      <div className={styles.chartsRow}>
        <div className="card">
          <div className="section-head">
            <span className="label">CPU & RAM — Historial</span>
            <span className="badge badge-green"><span className="pulse" />EN VIVO</span>
          </div>
          <RealtimeChart
            data={history}
            series={[
              { key: 'cpu', label: 'CPU %', color: 'var(--green)' },
              { key: 'ram', label: 'RAM %', color: 'var(--cyan)' },
            ]}
            height={180}
          />
        </div>
        <div className="card">
          <div className="section-head">
            <span className="label">Tráfico de Red — Mb/s</span>
            <span className="badge badge-green"><span className="pulse" />EN VIVO</span>
          </div>
          <RealtimeChart
            data={history}
            series={[
              { key: 'netRx', label: '↓ Descarga', color: 'var(--yellow)' },
              { key: 'netTx', label: '↑ Subida',   color: 'var(--blue)' },
            ]}
            height={180}
            yDomain={[0, 'auto']}
            unit=" Mb/s"
          />
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className={styles.chartsRow}>
        <div className="card">
          <div className="section-head">
            <span className="label">I/O de Disco — MB/s</span>
            <span className="badge badge-green"><span className="pulse" />EN VIVO</span>
          </div>
          <RealtimeChart
            data={history}
            series={[
              { key: 'diskRead',  label: 'Lectura',   color: 'var(--blue)' },
              { key: 'diskWrite', label: 'Escritura',  color: 'var(--red)' },
            ]}
            height={160}
            yDomain={[0, 'auto']}
            unit=" MB/s"
          />
        </div>

        {/* CPU Cores */}
        <div className="card">
          <div className="section-head">
            <span className="label">Carga por Núcleo</span>
            <span className="badge badge-cyan">CPU CORES</span>
          </div>
          <div className={styles.coresGrid}>
            {(current?.cpu?.cores || Array(8).fill(0)).map((load, i) => (
              <div key={i} className={styles.coreItem}>
                <div className={styles.coreLabel + ' mono'}>C{i}</div>
                <div className={styles.coreBarTrack}>
                  <div
                    className={styles.coreBarFill}
                    style={{
                      width: `${load}%`,
                      background: load >= 90 ? 'var(--red)' : load >= 75 ? 'var(--yellow)' : 'var(--green)',
                    }}
                  />
                </div>
                <div className={styles.coreVal + ' mono'}>{load.toFixed(0)}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Processes */}
      <div className="card">
        <div className="section-head">
          <span className="label">Top Procesos por CPU</span>
          <div style={{ display:'flex', gap: 8 }}>
            <span className="badge badge-cyan">Total: {current?.processes?.total ?? '—'}</span>
            <span className="badge badge-green">Activos: {current?.processes?.running ?? '—'}</span>
          </div>
        </div>
        <table className={styles.procTable}>
          <thead>
            <tr>
              {['PID','Proceso','CPU %','RAM %','Estado'].map(h => (
                <th key={h} className="label">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(current?.processes?.top || []).map(p => (
              <tr key={p.pid}>
                <td className="mono" style={{ color: 'var(--text-4)' }}>{p.pid}</td>
                <td style={{ color: 'var(--text-1)', fontWeight: 500 }}>{p.name}</td>
                <td className="mono" style={{ color: p.cpu > 50 ? 'var(--red)' : p.cpu > 20 ? 'var(--yellow)' : 'var(--green)' }}>
                  {p.cpu.toFixed(1)}%
                </td>
                <td className="mono" style={{ color: 'var(--cyan)' }}>{p.mem.toFixed(1)}%</td>
                <td>
                  <span className={`badge badge-${p.state === 'running' ? 'green' : p.state === 'sleeping' ? 'blue' : 'yellow'}`}>
                    {p.state}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
