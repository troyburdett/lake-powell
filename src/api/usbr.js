const RISE_BASE = 'https://data.usbr.gov/rise/api';

// Lake Powell catalog item IDs (site 919)
// Confirmed from https://data.usbr.gov/rise/api/catalog?siteid=919
const PARAM = {
  elevation: 6124,  // Water Surface Elevation (ft-msl)
  storage:   6122,  // End-of-Month Content (ac-ft)
};

const FULL_CAPACITY_AC_FT = 26_215_000; // Lake Powell full pool

function isoDate(date) {
  return date.toISOString().split('T')[0] + 'T00:00:00';
}

async function fetchRISE(paramId, after, before, limit = null) {
  let url = `${RISE_BASE}/result/raw?itemId=${paramId}&after=${after}&before=${before}&order=desc`;
  if (limit) url += `&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`USBR RISE ${res.status} (param ${paramId})`);
  return res.json();
}

function latestValue(data) {
  for (const item of data ?? []) {
    const raw = item?.attributes?.result;
    if (raw != null && raw !== '' && !isNaN(parseFloat(raw))) {
      return { value: parseFloat(raw), dateTime: item.attributes?.dataDateTime };
    }
  }
  return null;
}

export async function fetchReservoirCurrent() {
  const now = new Date();
  const monthAgo = new Date(now - 35 * 86400000);
  const after = isoDate(monthAgo);
  const before = isoDate(new Date(now.getTime() + 86400000));

  const [elevJson, storJson] = await Promise.all([
    fetchRISE(PARAM.elevation, after, before, 5),
    fetchRISE(PARAM.storage, after, before, 5),
  ]);

  const elev = latestValue(elevJson?.data);
  const stor = latestValue(storJson?.data);

  const storageAcFt = stor ? Math.round(stor.value) : null;
  const capacityPct = storageAcFt != null
    ? Math.round((storageAcFt / FULL_CAPACITY_AC_FT) * 1000) / 10
    : null;

  return {
    elevationFt: elev ? Math.round(elev.value * 10) / 10 : null,
    storageAcFt,
    capacityPct,
    updatedAt: elev?.dateTime ?? stor?.dateTime ?? null,
  };
}

export async function fetchReservoirHistory(days = 30) {
  const now = new Date();
  const start = new Date(now - days * 86400000);
  const after = isoDate(start);
  const before = isoDate(new Date(now.getTime() + 86400000));

  const [elevJson, storJson] = await Promise.all([
    fetchRISE(PARAM.elevation, after, before),
    fetchRISE(PARAM.storage, after, before),
  ]);

  const elevByDate = {};
  for (const item of elevJson?.data ?? []) {
    const raw = item?.attributes?.result;
    if (raw == null || isNaN(parseFloat(raw))) continue;
    const date = item.attributes?.dataDateTime?.split('T')[0];
    if (date && !elevByDate[date]) elevByDate[date] = parseFloat(raw);
  }

  const storByDate = {};
  for (const item of storJson?.data ?? []) {
    const raw = item?.attributes?.result;
    if (raw == null || isNaN(parseFloat(raw))) continue;
    const date = item.attributes?.dataDateTime?.split('T')[0];
    if (date && !storByDate[date]) storByDate[date] = parseFloat(raw);
  }

  const dates = [...new Set([...Object.keys(elevByDate), ...Object.keys(storByDate)])].sort();
  return dates.map(date => ({
    date,
    elevationFt: elevByDate[date] != null ? Math.round(elevByDate[date] * 10) / 10 : null,
    storageAcFt: storByDate[date] != null ? Math.round(storByDate[date]) : null,
    capacityPct: storByDate[date] != null
      ? Math.round((storByDate[date] / FULL_CAPACITY_AC_FT) * 1000) / 10
      : null,
  }));
}
