import styles from './MetricCard.module.css';

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B','KB','MB','GB','TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export default function MetricCard({ label, value, unit, subtext, percent, color, icon, extra }) {
  const pct = Math.min(100, Math.max(0, percent ?? value ?? 0));
  const isWarn = pct >= 75;
  const isCrit = pct >= 90;
  const barColor = isCrit ? 'var(--red)' : isWarn ? 'var(--yellow)' : color;

  return (
    <div className={styles.card} style={{ '--accent': color }}>
      <div className={styles.header}>
        <span className={styles.label + ' label'}>{label}</span>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.value + ' mono'} style={{ color }}>
        {typeof value === 'number' ? value.toFixed(value < 10 ? 1 : 0) : value}
        <span className={styles.unit}>{unit}</span>
      </div>
      {subtext && <div className={styles.sub}>{subtext}</div>}
      <div className={styles.barTrack}>
        <div
          className={styles.barFill}
          style={{ width: `${pct}%`, background: barColor, boxShadow: `0 0 8px ${barColor}80` }}
        />
      </div>
      {extra && <div className={styles.extra}>{extra}</div>}
    </div>
  );
}
