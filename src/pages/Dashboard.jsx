import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import ErrorBanner from '../components/ErrorBanner';
import { fetchCurrentInflow } from '../api/usgs';
import { fetchReservoirCurrent } from '../api/usbr';

const REFRESH_MS = 5 * 60 * 1000;

function formatTime(isoString) {
  if (!isoString) return null;
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
}

export default function Dashboard() {
  const [inflow, setInflow] = useState(null);
  const [reservoir, setReservoir] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [inf, res] = await Promise.all([fetchCurrentInflow(), fetchReservoirCurrent()]);
      setInflow(inf);
      setReservoir(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, REFRESH_MS);
    return () => clearInterval(interval);
  }, [load]);

  if (loading) return <Loading message="Fetching water data..." />;

  const updatedAt = formatTime(inflow?.updatedAt ?? reservoir?.updatedAt);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Lake Powell Status</h1>
        {updatedAt && <p className="page-subtitle">Last updated: {updatedAt}</p>}
        <button className="btn btn-secondary" onClick={load}>Refresh</button>
      </div>

      {error && <ErrorBanner message={`Data error: ${error}`} onRetry={load} />}

      <section className="section">
        <h2 className="section-title">Reservoir</h2>
        <div className="stat-grid">
          <StatCard
            label="Water Surface Elevation"
            value={reservoir?.elevationFt}
            unit="ft"
            sub="above mean sea level"
          />
          <StatCard
            label="Storage"
            value={reservoir?.storageAcFt != null ? (reservoir.storageAcFt / 1_000_000).toFixed(2) : null}
            unit="M ac-ft"
            sub={reservoir?.storageAcFt != null ? reservoir.storageAcFt.toLocaleString() + ' acre-feet' : null}
          />
          <StatCard
            label="Capacity"
            value={reservoir?.capacityPct}
            unit="%"
            sub="of full pool (26.2M ac-ft)"
          />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Inflow Gauges</h2>
        <div className="stat-grid">
          <StatCard
            label="Total Measured Inflow"
            value={inflow?.totalCfs}
            unit="cfs"
            sub="sum of monitored gauges"
          />
          <StatCard
            label="San Juan River"
            value={inflow?.sanJuan}
            unit="cfs"
            sub="near Bluff, UT"
          />
          <StatCard
            label="Colorado River"
            value={inflow?.coloradoLeesFerry}
            unit="cfs"
            sub="at Lees Ferry, AZ"
          />
          <StatCard
            label="Gunnison River"
            value={inflow?.coloradoCimarron}
            unit="cfs"
            sub="upper Colorado basin"
          />
        </div>
      </section>

      <p className="data-source">
        Data: <a href="https://waterservices.usgs.gov" target="_blank" rel="noopener noreferrer">USGS Water Services</a> &amp;{' '}
        <a href="https://data.usbr.gov" target="_blank" rel="noopener noreferrer">USBR RISE API</a>
      </p>
    </div>
  );
}
