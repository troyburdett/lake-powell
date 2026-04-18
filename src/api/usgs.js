const IV_BASE = 'https://waterservices.usgs.gov/nwis/iv/';
const DV_BASE = 'https://waterservices.usgs.gov/nwis/dv/';

// Site codes for Lake Powell inflows
const SITES = {
  sanJuan:        '09379500', // San Juan River near Bluff, UT
  coloradoLeesFerry: '09380000', // Colorado River at Lees Ferry, AZ
  coloradoCimarron:  '09152500', // Gunnison River (upper Colorado basin)
};

const SITE_LIST = Object.values(SITES).join(',');

function parseTimeSeries(timeSeries) {
  const result = {};
  for (const series of timeSeries) {
    const siteCode = series.sourceInfo?.siteCode?.[0]?.value;
    const values = series.values?.[0]?.value ?? [];
    const latest = values.filter(v => v.value !== '-999999').at(-1);
    const siteName = Object.entries(SITES).find(([, v]) => v === siteCode)?.[0] ?? siteCode;
    result[siteName] = latest ? parseFloat(latest.value) : null;
    if (latest) result._updatedAt = latest.dateTime;
  }
  return result;
}

export async function fetchCurrentInflow() {
  const url = `${IV_BASE}?sites=${SITE_LIST}&parameterCd=00060&period=PT2H&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`USGS IV ${res.status}`);
  const json = await res.json();
  const parsed = parseTimeSeries(json.value?.timeSeries ?? []);

  const values = [parsed.sanJuan, parsed.coloradoLeesFerry, parsed.coloradoCimarron].filter(v => v != null);
  const totalCfs = values.length ? Math.round(values.reduce((a, b) => a + b, 0)) : null;

  return {
    sanJuan: parsed.sanJuan != null ? Math.round(parsed.sanJuan) : null,
    coloradoLeesFerry: parsed.coloradoLeesFerry != null ? Math.round(parsed.coloradoLeesFerry) : null,
    coloradoCimarron: parsed.coloradoCimarron != null ? Math.round(parsed.coloradoCimarron) : null,
    totalCfs,
    updatedAt: parsed._updatedAt ?? null,
  };
}

export async function fetchInflowHistory(days = 30) {
  const url = `${DV_BASE}?sites=${SITE_LIST}&parameterCd=00060&period=P${days}D&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`USGS DV ${res.status}`);
  const json = await res.json();

  // Build a date-keyed map from all series
  const byDate = {};
  for (const series of json.value?.timeSeries ?? []) {
    const siteCode = series.sourceInfo?.siteCode?.[0]?.value;
    const siteName = Object.entries(SITES).find(([, v]) => v === siteCode)?.[0] ?? siteCode;
    for (const entry of series.values?.[0]?.value ?? []) {
      if (entry.value === '-999999') continue;
      const date = entry.dateTime.split('T')[0];
      if (!byDate[date]) byDate[date] = { date };
      byDate[date][siteName] = parseFloat(entry.value);
    }
  }

  return Object.values(byDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(row => ({
      ...row,
      totalCfs: Math.round(
        [row.sanJuan, row.coloradoLeesFerry, row.coloradoCimarron]
          .filter(v => v != null)
          .reduce((a, b) => a + b, 0)
      ),
    }));
}
