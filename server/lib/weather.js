// Real forecast data from Open-Meteo (free, no key, CC BY 4.0) plus the farm-risk rules.
// Nothing here is invented: every number comes from the forecast response.

const cache = new Map(); // "lat,lng" -> { at, data }
const TTL = 15 * 60 * 1000;

async function fetchForecast(lat, lng) {
  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', lat.toFixed(4));
  url.searchParams.set('longitude', lng.toFixed(4));
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m');
  url.searchParams.set('hourly', 'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m');
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');

  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const data = await res.json();
  cache.set(key, { at: Date.now(), data });
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  return data;
}

// Stats over the next `hours` hours, starting from the current hour.
function windowStats(forecast, hours = 72) {
  const h = forecast.hourly;
  const nowIso = forecast.current.time.slice(0, 13); // "2026-12-22T14"
  let start = h.time.findIndex((t) => t.slice(0, 13) === nowIso);
  if (start < 0) start = 0;
  const end = Math.min(start + hours, h.time.length);

  let sumT = 0, sumRH = 0, n = 0, rain = 0, rainHours = 0, rh90 = 0, minT = 99, maxT = -99;
  for (let i = start; i < end; i++) {
    const t = h.temperature_2m[i], rh = h.relative_humidity_2m[i], p = h.precipitation[i] || 0;
    if (t == null || rh == null) continue;
    sumT += t; sumRH += rh; n++;
    rain += p;
    if (p >= 0.1) rainHours++;
    if (rh >= 90) rh90++;
    if (t < minT) minT = t;
    if (t > maxT) maxT = t;
  }
  if (!n) return null;
  return {
    hours: n,
    avgT: sumT / n,
    minT, maxT,
    avgRH: sumRH / n,
    hoursRH90: rh90,
    rainMM: rain,
    rainHours,
  };
}

// ---------------------------------------------------------------------------
// Disease / pest risk rules.
// These are agronomic rules of thumb (what weather each problem likes), NOT a
// prediction that infection will happen. Each rule lists 3 conditions; the
// number met decides the level: 3 = high, 2 = moderate, otherwise low.
// The conditions that were met are returned so the farmer can see WHY.
// ---------------------------------------------------------------------------
const COND = {
  warm_20_28: { id: 'warm_20_28', test: (s) => s.avgT >= 20 && s.avgT <= 28 },
  warm_24_30: { id: 'warm_24_30', test: (s) => s.avgT >= 24 && s.avgT <= 30 },
  warm_25_32: { id: 'warm_25_32', test: (s) => s.avgT >= 25 && s.avgT <= 32 },
  warm_25_35: { id: 'warm_25_35', test: (s) => s.avgT >= 25 && s.avgT <= 35 },
  cool_10_24: { id: 'cool_10_24', test: (s) => s.avgT >= 10 && s.avgT <= 24 },
  hot_day: { id: 'hot_day', test: (s) => s.maxT >= 32 },
  humid_80: { id: 'humid_80', test: (s) => s.avgRH >= 80 },
  humid_85: { id: 'humid_85', test: (s) => s.avgRH >= 85 || s.hoursRH90 >= 12 },
  humid_90h: { id: 'humid_90h', test: (s) => s.hoursRH90 >= 12 },
  low_rh: { id: 'low_rh', test: (s) => s.avgRH <= 70 },
  mid_rh: { id: 'mid_rh', test: (s) => s.avgRH >= 55 },
  wet: { id: 'wet', test: (s) => s.rainHours >= 3 || s.rainMM >= 5 },
  wet_some: { id: 'wet_some', test: (s) => s.rainHours >= 2 },
  dry: { id: 'dry', test: (s) => s.rainMM < 3 },
  rain_light: { id: 'rain_light', test: (s) => s.rainMM < 10 },
};

const RULES = {
  leaf_blast: ['warm_20_28', 'humid_85', 'wet'],
  brown_planthopper: ['warm_25_32', 'humid_80', 'wet'],
  bacterial_leaf_blight: ['warm_25_32', 'humid_80', 'wet'],
  leaf_curl_virus: ['hot_day', 'dry', 'low_rh'],
  anthracnose: ['warm_24_30', 'humid_85', 'wet'],
  thrips_mites: ['hot_day', 'dry', 'low_rh'],
  leaf_spot: ['warm_25_32', 'humid_80', 'wet'],
  pink_bollworm: ['warm_25_35', 'mid_rh', 'rain_light'],
  whitefly: ['hot_day', 'dry', 'low_rh'],
  early_blight: ['warm_24_30', 'humid_80', 'wet_some'],
  late_blight: ['cool_10_24', 'humid_90h', 'wet'],
  tylcv: ['hot_day', 'dry', 'low_rh'],
};

function assessRisks(stats, problems) {
  return Object.entries(RULES).map(([key, conds]) => {
    const met = conds.filter((c) => COND[c].test(stats));
    const level = met.length >= 3 ? 'high' : met.length === 2 ? 'moderate' : 'low';
    return { problem: key, crop: problems[key].crop, level, met, total: conds.length };
  });
}

// General weather alerts for the next 7 days. Structured (code + numbers);
// the browser turns them into English or Telugu sentences.
function buildAlerts(forecast, stats) {
  const d = forecast.daily;
  const alerts = [];
  for (let i = 0; i < d.time.length; i++) {
    const day = d.time[i];
    const rain = d.precipitation_sum[i] || 0;
    const tmax = d.temperature_2m_max[i];
    const wind = d.wind_speed_10m_max[i] || 0;
    if (rain >= 50) alerts.push({ code: 'heavy_rain', severity: 'high', day, value: Math.round(rain) });
    else if (rain >= 15) alerts.push({ code: 'rain', severity: 'moderate', day, value: Math.round(rain) });
    if (tmax >= 38) alerts.push({ code: 'heat', severity: 'high', day, value: Math.round(tmax) });
    if (wind >= 30) alerts.push({ code: 'wind', severity: 'moderate', day, value: Math.round(wind) });
  }
  if (stats && stats.avgRH >= 85 && stats.hours >= 48) {
    alerts.push({ code: 'humid_spell', severity: 'moderate', day: d.time[0], value: Math.round(stats.avgRH) });
  }
  const week = d.precipitation_sum.reduce((a, b) => a + (b || 0), 0);
  const hotDays = d.temperature_2m_max.filter((t) => t >= 35).length;
  if (week < 2 && hotDays >= 4) {
    alerts.push({ code: 'dry_spell', severity: 'moderate', day: d.time[0], value: Math.round(week) });
  }
  const order = { high: 0, moderate: 1, low: 2 };
  alerts.sort((a, b) => order[a.severity] - order[b.severity] || a.day.localeCompare(b.day));
  return alerts;
}

// Spray timing: find good windows in the next 48 hours.
// Good hour = no rain now or in the following 3 hours, rain chance low, wind 3-15 km/h, not too hot, daytime 6am-7pm.
function sprayWindows(forecast) {
  const h = forecast.hourly;
  const nowIso = forecast.current.time.slice(0, 13);
  let start = h.time.findIndex((t) => t.slice(0, 13) === nowIso);
  if (start < 0) start = 0;
  const end = Math.min(start + 48, h.time.length);

  const hours = [];
  for (let i = start; i < end; i++) {
    const hour = Number(h.time[i].slice(11, 13));
    let rainSoon = 0, probMax = 0;
    for (let j = i; j < Math.min(i + 4, h.time.length); j++) {
      rainSoon += h.precipitation[j] || 0;
      probMax = Math.max(probMax, h.precipitation_probability[j] || 0);
    }
    const wind = h.wind_speed_10m[i];
    const temp = h.temperature_2m[i];
    let verdict = 'good';
    const reasons = [];
    if (hour < 6 || hour >= 19) { verdict = 'night'; }
    else {
      if (rainSoon >= 0.2 || probMax >= 50) { verdict = 'avoid'; reasons.push('rain'); }
      if (wind > 15) { verdict = 'avoid'; reasons.push('wind'); }
      else if (wind < 2 && verdict === 'good') { /* very still air is fine */ }
      if (temp > 34) { if (verdict === 'good') verdict = 'ok'; reasons.push('hot'); }
      if (verdict === 'good' && (probMax >= 30)) { verdict = 'ok'; reasons.push('chance_rain'); }
    }
    hours.push({ time: h.time[i], hour, verdict, reasons, temp, wind, rain: h.precipitation[i] || 0, prob: h.precipitation_probability[i] || 0 });
  }

  // join consecutive "good" hours into windows
  const windows = [];
  let cur = null;
  for (const x of hours) {
    if (x.verdict === 'good') {
      if (!cur) cur = { from: x.time, to: x.time, hours: 0 };
      cur.to = x.time; cur.hours++;
    } else if (cur) { windows.push(cur); cur = null; }
  }
  if (cur) windows.push(cur);
  const best = windows.filter((w) => w.hours >= 2).sort((a, b) => b.hours - a.hours || a.from.localeCompare(b.from)).slice(0, 3)
    .sort((a, b) => a.from.localeCompare(b.from));
  return { hours, windows: best };
}

module.exports = { fetchForecast, windowStats, assessRisks, buildAlerts, sprayWindows };
