const express = require('express');
const db = require('../db');
const { crops, problems } = require('../data/knowledge');
const { distanceKm, validLatLng } = require('../lib/geo');
const { loadOutbreaks, RADIUS_KM } = require('../lib/outbreaks');
const W = require('../lib/weather');
const { deviceId, wrap } = require('../lib/util');

const router = express.Router();

// Builds the farmer's alert feed from REAL sources only:
//   - the live weather forecast for their location
//   - outbreak reports made by other farmers within 3 km
//   - follow-up reminders the farmer set in their own diary
// Items are structured (code + numbers); the browser writes the sentence in English/Telugu.
router.get('/notifications', deviceId, wrap(async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  const mine = String(req.query.crops || '').split(',').filter((c) => crops.some((x) => x.key === c));
  const cropSet = mine.length ? mine : crops.map((c) => c.key);
  const items = [];
  const notes = { weatherOk: null };

  const located = validLatLng(lat, lng);

  if (located) {
    // Weather
    try {
      const f = await W.fetchForecast(lat, lng);
      const stats = W.windowStats(f, 72);
      for (const a of W.buildAlerts(f, stats)) {
        items.push({
          id: `w-${a.code}-${a.day}`, kind: 'weather', severity: a.severity,
          code: a.code, params: { day: a.day, value: a.value }, ts: Date.parse(a.day) || Date.now(),
        });
      }
      if (stats) {
        const today = new Date().toISOString().slice(0, 10);
        for (const r of W.assessRisks(stats, problems)) {
          if (!cropSet.includes(r.crop) || r.level === 'low') continue;
          items.push({
            id: `r-${r.problem}-${today}-${r.level}`, kind: 'risk', severity: r.level,
            code: 'risk', params: { problem: r.problem, crop: r.crop, level: r.level }, ts: Date.now(),
          });
        }
      }
      notes.weatherOk = true;
    } catch {
      notes.weatherOk = false;
    }

    // Nearby outbreaks from other farmers
    const rows = loadOutbreaks({}).filter(
      (r) => r.computed !== 'resolved' && r.device_id !== req.deviceId &&
             cropSet.includes(r.crop) && distanceKm(lat, lng, r.lat, r.lng) <= RADIUS_KM
    );
    const groups = new Map();
    for (const r of rows) {
      const g = groups.get(r.problem_key) || { problem: r.problem_key, crop: r.crop, count: 0, nearest: 99, latest: 0, confirmed: false };
      g.count++;
      g.nearest = Math.min(g.nearest, distanceKm(lat, lng, r.lat, r.lng));
      g.latest = Math.max(g.latest, r.created_at);
      if (r.computed === 'confirmed') g.confirmed = true;
      groups.set(r.problem_key, g);
    }
    for (const g of groups.values()) {
      items.push({
        id: `o-${g.problem}-${g.count}`, kind: 'outbreak', severity: g.confirmed ? 'high' : 'moderate',
        code: 'outbreak',
        params: { problem: g.problem, crop: g.crop, count: g.count, km: Math.max(0.5, Math.round(g.nearest * 2) / 2), confirmed: g.confirmed },
        ts: g.latest,
      });
    }
  }

  // Follow-up reminders from the farmer's own diary
  const today = new Date().toISOString().slice(0, 10);
  const due = db
    .prepare('SELECT id, plot, crop, problem_key, followup_date FROM diary WHERE device_id = ? AND followup_done = 0 AND followup_date IS NOT NULL AND followup_date <= ? ORDER BY followup_date')
    .all(req.deviceId, today);
  for (const d of due) {
    items.push({
      id: `f-${d.id}`, kind: 'reminder', severity: d.followup_date < today ? 'moderate' : 'low',
      code: 'followup', params: { plot: d.plot, crop: d.crop, problem: d.problem_key, date: d.followup_date, diaryId: d.id },
      ts: Date.parse(d.followup_date) || Date.now(),
    });
  }

  const order = { high: 0, moderate: 1, low: 2 };
  items.sort((a, b) => order[a.severity] - order[b.severity] || b.ts - a.ts);
  res.json({ located, radiusKm: RADIUS_KM, ...notes, items });
}));

module.exports = router;
