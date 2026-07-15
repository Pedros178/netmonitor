import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 12px' }}>
      {payload.map((p, i) => (
        <div key={i} className="mono" style={{ fontSize: 12, color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}{p.unit || ''}
        </div>
      ))}
    </div>
  );
};

export default function RealtimeChart({ data, series, height = 160, yDomain = [0, 100], unit = '%' }) {
  const chartData = data[series[0].key]?.map((pt, i) => {
    const row = { i };
    series.forEach(s => {
      row[s.key] = data[s.key]?.[i]?.v ?? 0;
    });
    return row;
  }) || [];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
        <defs>
          {series.map(s => (
            <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={s.color} stopOpacity={0.25} />
              <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" strokeOpacity={0.5} vertical={false} />
        <XAxis dataKey="i" hide />
        <YAxis domain={yDomain} tick={{ fontSize: 10, fill: 'var(--text-4)', fontFamily: 'JetBrains Mono' }} />
        <Tooltip content={<CustomTooltip />} />
        {series.length > 1 && (
          <Legend
            wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono', paddingTop: 6 }}
            formatter={(v) => <span style={{ color: 'var(--text-3)' }}>{v}</span>}
          />
        )}
        {series.map(s => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={s.color}
            fill={`url(#grad-${s.key})`}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
            unit={unit}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
