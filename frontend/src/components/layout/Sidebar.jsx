import { NavLink } from 'react-router-dom';
import { useMetrics } from '../../contexts/MetricsContext.jsx';
import styles from './Sidebar.module.css';

const navItems = [
  { to: '/dashboard', icon: '▤', label: 'Dashboard' },
  { to: '/processes', icon: '◈', label: 'Procesos' },
  { to: '/network',   icon: '⇅', label: 'Red' },
  { to: '/devices',   icon: '⊡', label: 'Equipos' },
  { to: '/alerts',    icon: '◎', label: 'Alertas' },
  { to: '/settings',  icon: '⚙', label: 'Configuración' },
];

function MiniBar({ value, color }) {
  return (
    <div style={{ height: 3, background: 'var(--bg-0)', borderRadius: 2, overflow: 'hidden', marginTop: 2 }}>
      <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 2, transition: 'width 0.8s ease', boxShadow: `0 0 6px ${color}` }} />
    </div>
  );
}

export default function Sidebar() {
  const { current } = useMetrics();

  const cpu = current?.cpu?.usage ?? 0;
  const ram = current?.ram?.percent ?? 0;
  const disk = current?.disk?.percent ?? 0;
  const dl = (current?.network?.download ?? 0).toFixed(1);
  const ul = (current?.network?.upload ?? 0).toFixed(1);

  const fmt = (n) => n.toFixed(0);

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `${styles.item}${isActive ? ' ' + styles.active : ''}`}
          >
            <span className={styles.icon}>{item.icon}</span>
            <span className={styles.label}>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.miniMetrics}>
        <div className={styles.mmTitle + ' label'}>SISTEMA</div>
        {[
          { label: 'CPU',  value: cpu,  color: 'var(--green)',  display: fmt(cpu)+'%' },
          { label: 'RAM',  value: ram,  color: 'var(--cyan)',   display: fmt(ram)+'%' },
          { label: 'DISCO',value: disk, color: 'var(--purple)', display: fmt(disk)+'%' },
        ].map(m => (
          <div key={m.label} className={styles.mmRow}>
            <div style={{ display:'flex', justifyContent:'space-between' }}>
              <span className={styles.mmLabel}>{m.label}</span>
              <span className={styles.mmVal + ' mono'} style={{ color: m.color }}>{m.display}</span>
            </div>
            <MiniBar value={m.value} color={m.color} />
          </div>
        ))}
        <div style={{ marginTop: 8, padding: '6px 0', borderTop: '1px solid var(--border)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize: 11 }}>
            <span className={styles.mmLabel}>↓ Descarga</span>
            <span className={styles.mmVal + ' mono'} style={{ color: 'var(--yellow)' }}>{dl} Mb/s</span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize: 11, marginTop: 4 }}>
            <span className={styles.mmLabel}>↑ Subida</span>
            <span className={styles.mmVal + ' mono'} style={{ color: 'var(--blue)' }}>{ul} Mb/s</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
