import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { formatTime } from '../../utils/format';

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#1C2128', border: '1px solid #30363D',
      borderRadius: 8, padding: '8px 12px',
      fontFamily: 'JetBrains Mono', fontSize: 11,
    }}>
      {label && <div style={{ color: '#8B949E', marginBottom: 4 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}{unit || ''}</strong>
        </div>
      ))}
    </div>
  );
};

export function TimeSeriesChart({ title, badge, data, series, unit, height = 160, yDomain = [0, 100], chartType = 'area', threshold }) {
  const ChartComponent = chartType === 'line' ? LineChart : chartType === 'bar' ? BarChart : AreaChart;

  return (
    <div style={{
      background: '#1C2128', border: '1px solid #30363D',
      borderRadius: 12, padding: '16px 16px 8px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 600, color: '#E6EDF3' }}>{title}</span>
        {badge && (
          <span style={{
            fontFamily: 'JetBrains Mono', fontSize: 10,
            padding: '2px 8px', borderRadius: 10,
            background: 'rgba(0,255,135,0.1)', color: '#00FF87',
            border: '1px solid rgba(0,255,135,0.2)',
          }}>{badge}</span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <ChartComponent data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#21262D" vertical={false}/>
          <XAxis
            dataKey="ts"
            tickFormatter={ts => formatTime(ts).slice(0, 5)}
            tick={{ fill: '#484F58', fontSize: 9, fontFamily: 'JetBrains Mono' }}
            interval="preserveStartEnd"
            axisLine={false} tickLine={false}
          />
          <YAxis
            domain={yDomain}
            tick={{ fill: '#484F58', fontSize: 9, fontFamily: 'JetBrains Mono' }}
            axisLine={false} tickLine={false}
            tickFormatter={v => `${v}${unit || ''}`}
          />
          <Tooltip content={<CustomTooltip unit={unit}/>}/>
          {series.length > 1 && <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 10 }}/>}
          {threshold && (
            <ReferenceLine y={threshold} stroke="#FF4757" strokeDasharray="4 4" strokeOpacity={0.6}/>
          )}
          {series.map(s => {
            if (chartType === 'bar') return (
              <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[2,2,0,0]}/>
            );
            if (chartType === 'line') return (
              <Line key={s.key} type="monotone" dataKey={s.key} name={s.name}
                stroke={s.color} strokeWidth={1.5} dot={false}
                style={{ filter: `drop-shadow(0 0 3px ${s.color})` }}
              />
            );
            return (
              <Area key={s.key} type="monotone" dataKey={s.key} name={s.name}
                stroke={s.color} strokeWidth={1.5} fill={`${s.color}18`} dot={false}
                style={{ filter: `drop-shadow(0 0 4px ${s.color})` }}
              />
            );
          })}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ title, segments, total }) {
  const validSegments = (segments || []).filter(s => s.value > 0);
  const size = 140;
  const r = 54, iR = 34;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div style={{
      background: '#1C2128', border: '1px solid #30363D',
      borderRadius: 12, padding: 16,
    }}>
      <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 600, color: '#E6EDF3', marginBottom: 12 }}>
        {title}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <svg width={size} height={size} style={{ flexShrink: 0 }}>
          {validSegments.map((seg, i) => {
            const pct = total > 0 ? seg.value / total : 0;
            const dashLen = circ * pct;
            const dash = `${dashLen} ${circ - dashLen}`;
            const thisOffset = circ * 0.25 - offset;
            offset += dashLen;
            return (
              <circle key={i} cx={size/2} cy={size/2} r={r}
                fill="none" stroke={seg.color} strokeWidth={20}
                strokeDasharray={dash}
                strokeDashoffset={thisOffset}
                transform={`rotate(-90 ${size/2} ${size/2})`}
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            );
          })}
          <circle cx={size/2} cy={size/2} r={iR} fill="#1C2128"/>
          <text x="50%" y="46%" textAnchor="middle" dominantBaseline="middle"
            fill="#E6EDF3" fontSize={16} fontFamily="JetBrains Mono" fontWeight={700}>
            {total > 0 ? `${Math.round((validSegments.find(s=>s.primary)?.value||validSegments[0]?.value||0)/total*100)}%` : '—'}
          </text>
          <text x="50%" y="62%" textAnchor="middle" dominantBaseline="middle"
            fill="#8B949E" fontSize={9} fontFamily="JetBrains Mono">
            usado
          </text>
        </svg>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {validSegments.map((seg, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: seg.color, flexShrink: 0 }}/>
              <div style={{ flex: 1, fontFamily: 'JetBrains Mono', fontSize: 10, color: '#8B949E' }}>{seg.label}</div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#E6EDF3', fontWeight: 600 }}>{seg.formatted}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CoreHeatmap({ cores = [] }) {
  return (
    <div style={{
      background: '#1C2128', border: '1px solid #30363D',
      borderRadius: 12, padding: 16,
    }}>
      <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 600, color: '#E6EDF3', marginBottom: 12 }}>
        CPU Cores
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(54px, 1fr))', gap: 8 }}>
        {cores.map((c) => {
          const pct = c.load;
          const color = pct >= 85 ? '#FF4757' : pct >= 65 ? '#FFD43B' : '#00FF87';
          return (
            <div key={c.core} style={{ textAlign: 'center' }}>
              <div style={{
                height: 36, background: `${color}${Math.round(pct * 2.55).toString(16).padStart(2,'0')}`,
                borderRadius: 6, border: `1px solid ${color}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'JetBrains Mono', fontSize: 11, color, fontWeight: 700,
                transition: 'background 0.5s',
              }}>
                {pct.toFixed(0)}%
              </div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#484F58', marginTop: 3 }}>
                C{c.core}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
