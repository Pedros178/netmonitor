import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { getUsageColor } from '../../utils/format';

function Ring({ pct, color, size = 72 }) {
  const r = (size / 2) - 7;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke="#21262D" strokeWidth={6}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={6}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 0.6s ease', filter: `drop-shadow(0 0 4px ${color})` }}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
        fill={color} fontSize={13} fontFamily="JetBrains Mono" fontWeight={700}>
        {Math.round(pct)}%
      </text>
    </svg>
  );
}

export function MetricCard({ label, icon, value, unit, pct, sub, color, trend, accentTop }) {
  const displayColor = color || getUsageColor(pct ?? value);

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? '#FF4757' : trend === 'down' ? '#00FF87' : '#484F58';

  return (
    <div style={{
      background: '#1C2128', border: '1px solid #30363D',
      borderRadius: 12, padding: 18, position: 'relative', overflow: 'hidden',
      transition: 'border-color 0.2s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#444C56'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#30363D'}
    >
      {/* Accent top bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: accentTop || displayColor,
        boxShadow: `0 0 8px ${accentTop || displayColor}`,
      }}/>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 10, color: '#8B949E', textTransform: 'uppercase', letterSpacing: 1.5, fontFamily: 'JetBrains Mono', marginBottom: 4 }}>
            {label}
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: displayColor, fontFamily: 'JetBrains Mono', lineHeight: 1 }}>
            {value !== undefined ? (
              <>
                {typeof value === 'number' ? value.toFixed(value >= 10 ? 0 : 1) : value}
                <span style={{ fontSize: 13, fontWeight: 400, opacity: 0.7, marginLeft: 3 }}>{unit}</span>
              </>
            ) : '—'}
          </div>
        </div>
        {pct !== undefined && <Ring pct={pct} color={displayColor}/>}
      </div>

      {sub && (
        <div style={{ fontSize: 11, color: '#8B949E', fontFamily: 'JetBrains Mono', marginBottom: 8 }}>
          {sub}
        </div>
      )}

      {trend && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: trendColor, fontFamily: 'JetBrains Mono' }}>
          <TrendIcon size={12} color={trendColor}/>
          {trend === 'up' ? 'Incrementando' : trend === 'down' ? 'Disminuyendo' : 'Estable'}
        </div>
      )}

      {/* Glow bg */}
      <div style={{
        position: 'absolute', bottom: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: `${displayColor}08`,
        pointerEvents: 'none',
      }}/>
    </div>
  );
}
