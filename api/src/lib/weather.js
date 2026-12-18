export const DEFAULT_LOCATION = {
  name: "London",
  latitude: 51.5072,
  longitude: -0.1276,
};

const YEARS = 5;
const SMOOTH_DAYS = 7;
const CACHE_HOURS = 24;

const cache = new Map();

async function fetchHistory(location) {
  const lastYear = new Date().getFullYear() - 1;
  const firstYear = lastYear - YEARS + 1;

  const url =
    "https://archive-api.open-meteo.com/v1/archive" +
    `?latitude=${location.latitude}&longitude=${location.longitude}` +
    `&start_date=${firstYear}-01-01&end_date=${lastYear}-12-31` +
    "&daily=temperature_2m_min,temperature_2m_max,precipitation_sum" +
    "&timezone=auto";

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open-Meteo answered ${response.status}`);
  }

  const data = await response.json();
  return { daily: data.daily, firstYear, lastYear };
}

function smooth(values) {
  const half = Math.floor(SMOOTH_DAYS / 2);
  return values.map((_, i) => {
    let total = 0;
    for (let offset = -half; offset <= half; offset++) {
      total += values[(i + offset + values.length) % values.length];
    }
    return total / SMOOTH_DAYS;
  });
}

function typicalYear(daily) {
  const days = {};

  daily.time.forEach((date, i) => {
    const key = date.slice(5);
    if (!days[key]) days[key] = { min: [], max: [], rain: [] };

    if (daily.temperature_2m_min[i] !== null) days[key].min.push(daily.temperature_2m_min[i]);
    if (daily.temperature_2m_max[i] !== null) days[key].max.push(daily.temperature_2m_max[i]);
    if (daily.precipitation_sum[i] !== null) days[key].rain.push(daily.precipitation_sum[i]);
  });

  const average = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
  const keys = Object.keys(days).sort();

  const tempMin = smooth(keys.map((key) => average(days[key].min)));
  const tempMax = smooth(keys.map((key) => average(days[key].max)));
  const rainMm = smooth(keys.map((key) => average(days[key].rain)));
  const rainChance = smooth(
    keys.map((key) => days[key].rain.filter((mm) => mm >= 1).length / days[key].rain.length),
  );

  const typical = {};
  keys.forEach((key, i) => {
    typical[key] = {
      tempMin: Math.round(tempMin[i] * 10) / 10,
      tempMax: Math.round(tempMax[i] * 10) / 10,
      rainMm: Math.round(rainMm[i] * 10) / 10,
      rainChance: Math.round(rainChance[i] * 100) / 100,
    };
  });
  return typical;
}

export async function getClimate(location = DEFAULT_LOCATION) {
  const cacheKey = `${location.latitude},${location.longitude}`;
  const saved = cache.get(cacheKey);

  if (saved && Date.now() - saved.time < CACHE_HOURS * 60 * 60 * 1000) {
    return saved.result;
  }

  const { daily, firstYear, lastYear } = await fetchHistory(location);
  const result = {
    location,
    years: [firstYear, lastYear],
    climate: typicalYear(daily),
  };

  cache.set(cacheKey, { time: Date.now(), result });
  return result;
}
