const express = require('express');
const { problems } = require('../data/knowledge');
const { validLatLng } = require('../lib/geo');
const W = require('../lib/weather');
const { wrap } = require('../lib/util');

const router = express.Router();

function readLatLng(req, res) {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  if (!validLatLng(lat, lng)) {
    res.status(400).json({ error: 'bad_location', message: 'Location is missing or invalid.' });
    return null;
  }
  return { lat, lng };
}

// Used by the browser when Open-Meteo is refusing the server (see seedForecast in lib/weather.js).
router.post('/weather/seed', wrap(async (req, res) => {
  const lat = parseFloat(req.body && req.body.lat);
  const lng = parseFloat(req.body && req.body.lng);
  if (!validLatLng(lat, lng) || !req.body.forecast) return res.status(400).json({ error: 'bad_location', message: 'Location is missing or invalid.' });
  res.json({ accepted: W.seedForecast(lat, lng, req.body.forecast) });
}));

router.get('/weather', wrap(async (req, res) => {
  const p = readLatLng(req, res);
  if (!p) return;
  let f;
  try { f = await W.fetchForecast(p.lat, p.lng); }
  catch (e) { console.error('[weather]', e.message, e.cause ? e.cause.code || e.cause.message : ''); return res.status(502).json({ error: 'weather_unavailable', message: 'Weather service is not reachable right now.', detail: e.message }); }

  const stats = W.windowStats(f, 72);
  res.json({
    source: 'Open-Meteo',
    fetchedAt: Date.now(),
    timezone: f.timezone,
    current: f.current,
    daily: f.daily,
    stats,
    risks: stats ? W.assessRisks(stats, problems) : [],
    alerts: W.buildAlerts(f, stats),
  });
}));

router.get('/spray', wrap(async (req, res) => {
  const p = readLatLng(req, res);
  if (!p) return;
  let f;
  try { f = await W.fetchForecast(p.lat, p.lng); }
  catch (e) { console.error('[weather]', e.message, e.cause ? e.cause.code || e.cause.message : ''); return res.status(502).json({ error: 'weather_unavailable', message: 'Weather service is not reachable right now.', detail: e.message }); }
  res.json({ ...W.sprayWindows(f), now: f.current.time });
}));

// Place-name search (Open-Meteo geocoding) so farmers without GPS can set a location.
router.get('/geocode', wrap(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 80);
  if (q.length < 2) return res.json({ items: [] });
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', q);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('countryCode', 'IN');
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    const d = await r.json();
    res.json({
      items: (d.results || []).map((x) => ({
        name: x.name,
        admin: [x.admin2, x.admin1].filter(Boolean).join(', '),
        lat: x.latitude,
        lng: x.longitude,
      })),
    });
  } catch {
    res.status(502).json({ error: 'geocode_unavailable', message: 'Place search is not reachable right now.' });
  }
}));

module.exports = router;
