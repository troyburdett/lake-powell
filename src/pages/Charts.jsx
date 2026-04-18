import { useState, useEffect, useCallback } from 'react';
import Chart from '../components/Chart';
import Loading from '../components/Loading';
import ErrorBanner from '../components/ErrorBanner';
import { fetchInflowHistory } from '../api/usgs';
import { fetchReservoirHistory } from '../api/usbr';

const PERIODS = [7, 30, 90];

export default function Charts() {
  const [period, setPeriod] = useState(30);
  const [inflowData, setInflowData] = useState([]);
  const [reservoirData, setReservoirData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (days) => {
    setLoading(true);
    setError(null);
    try {
      const [inf, res] = await Promise.all([
        fetchInflowHistory(days),
        fetchReservoirHistory(days),
      ]);
      setInflowData(inf);
      setReservoirData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(period); }, [period, load]);

  return (
    <div className="charts-page">
      <div className="page-header">
        <h1 className="page-title">Historical Charts</h1>
        <div className="period-selector">
          {PERIODS.map(p => (
            <button
              key={p}
              className={`period-btn ${period === p ? 'active' : ''}`}
              onClick={() => setPeriod(p)}
            >
              {p}d
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorBanner message={`Data error: ${error}`} onRetry={() => load(period)} />}

      {loading ? (
        <Loading message={`Loading ${period}-day history...`} />
      ) : (
        <div className="chart-sections">
          <section className="chart-section">
            <Chart
              data={inflowData}
              title="Inflow Rate"
              lines={[
                { key: 'totalCfs', label: 'Total (cfs)', color: '#0ea5e9' },
                { key: 'sanJuan', label: 'San Juan R.', color: '#38bdf8' },
                { key: 'coloradoLeesFerry', label: 'Colorado R. (Lees Ferry)', color: '#7dd3fc' },
              ]}
            />
          </section>

          <section className="chart-section">
            <Chart
              data={reservoirData}
              title="Reservoir Elevation"
              lines={[
                { key: 'elevationFt', label: 'Elevation (ft)', color: '#0369a1' },
              ]}
            />
          </section>

          <section className="chart-section">
            <Chart
              data={reservoirData}
              title="Storage Capacity"
              lines={[
                { key: 'capacityPct', label: 'Capacity (%)', color: '#0284c7' },
              ]}
            />
          </section>
        </div>
      )}

      <p className="data-source">
        Data: <a href="https://waterservices.usgs.gov" target="_blank" rel="noopener noreferrer">USGS Water Services</a> &amp;{' '}
        <a href="https://data.usbr.gov" target="_blank" rel="noopener noreferrer">USBR RISE API</a>
      </p>
    </div>
  );
}
