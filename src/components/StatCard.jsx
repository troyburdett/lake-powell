export default function StatCard({ label, value, unit, sub, trend }) {
  return (
    <div className="stat-card">
      <p className="stat-label">{label}</p>
      <div className="stat-value-row">
        <span className="stat-value">
          {value != null ? value.toLocaleString() : '—'}
        </span>
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
      {sub && <p className="stat-sub">{sub}</p>}
      {trend != null && (
        <p className={`stat-trend ${trend >= 0 ? 'trend-up' : 'trend-down'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}
        </p>
      )}
    </div>
  );
}
