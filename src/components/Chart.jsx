import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts';

const COLORS = ['#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd'];

export default function Chart({ data, lines, xKey = 'date', title }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        <p>No data available for this period.</p>
      </div>
    );
  }

  return (
    <div className="chart-wrapper">
      {title && <h3 className="chart-title">{title}</h3>}
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            tickFormatter={v => {
              const d = new Date(v + 'T12:00:00');
              return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            tickFormatter={v => v.toLocaleString()}
            width={70}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              fontSize: 13,
            }}
            formatter={(value, name) => [value != null ? value.toLocaleString() : '—', name]}
            labelFormatter={label => {
              const d = new Date(label + 'T12:00:00');
              return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
            }}
          />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          {lines.map((line, i) => (
            <Line
              key={line.key}
              type="monotone"
              dataKey={line.key}
              name={line.label ?? line.key}
              stroke={line.color ?? COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
