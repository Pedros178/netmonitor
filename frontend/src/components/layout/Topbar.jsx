import { useState, useEffect } from 'react';
import { useMetrics } from '../../contexts/MetricsContext.jsx';
import { useAlerts } from '../../contexts/AlertsContext.jsx';
import { NavLink } from 'react-router-dom';
import styles from './Topbar.module.css';

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={styles.clock + ' mono'}>
      {time.toLocaleTimeString('es-MX', { hour12: false })}
    </span>
  );
}

export default function Topbar() {
  const { wsStatus, current } = useMetrics();
  const { stats, fetchAlerts } = useAlerts();

  useEffect(() => {
    fetchAlerts();
    const id = setInterval(fetchAlerts, 10000);
    return () => clearInterval(id);
  }, [fetchAlerts]);

  const statusColor = wsStatus === 'connected' ? 'var(--green)' : wsStatus === 'connecting' ? 'var(--yellow)' : 'var(--red)';
  const statusLabel = wsStatus === 'connected' ? 'EN VIVO' : wsStatus === 'connecting' ? 'CONECTANDO' : 'DESCONECTADO';

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <div className={styles.logo}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="var(--green)" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M2 17l10 5 10-5" stroke="var(--cyan)" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M2 12l10 5 10-5" stroke="var(--blue)" strokeWidth="2" strokeLinejoin="round"/>
          </svg>
          <span className={styles.logoText}>Net<span>Monitor</span></span>
        </div>
        <div className={styles.statusBadge} style={{ color: statusColor, borderColor: `${statusColor}33`, background: `${statusColor}10` }}>
          <span className="pulse" style={{ color: statusColor }} />
          {statusLabel}
        </div>
      </div>

      <nav className={styles.nav}>
        {[
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/processes', label: 'Procesos' },
          { to: '/network', label: 'Red' },
          { to: '/devices', label: 'Equipos' },
          { to: '/alerts', label: `Alertas${stats.unacknowledged > 0 ? ` (${stats.unacknowledged})` : ''}` },
          { to: '/settings', label: 'Config' },
        ].map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `${styles.navLink}${isActive ? ' ' + styles.navActive : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.right}>
        {current?.os?.hostname && (
          <span className={styles.hostname + ' mono'}>{current.os.hostname}</span>
        )}
        <Clock />
      </div>
    </header>
  );
}
