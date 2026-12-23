const express = require('express');
const db = require('../db');
const { crops, problems } = require('../data/knowledge');
const { distanceKm, roundCoord, validLatLng } = require('../lib/geo');
const { loadOutbreaks, publicView, RADIUS_KM } = require('../lib/outbreaks');
const { deviceId, newId, rateLimit, DAY } = require('../lib/util');

const router = express.Router();

// Public list. Optional ?lat=&lng= adds the distance from the farmer and a "nearby" list.
router.get('/outbreaks', (req, res) => {
  const crop = crops.some((c) => c.key === req.query.crop) ? req.query.crop : undefined;
  const problem = problems[req.query.problem] ? req.query.problem : undefined;
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  const from = validLatLng(lat, lng) ? { lat, lng } : null;

  const rows = loadOutbreaks({ crop, problem });
  const items = rows.map((r) => publicView(r, from));
  const nearby = from
    ? rows
        .filter((r) => r.computed !== 'resolved' && distanceKm(lat, lng, r.lat, r.lng) <= RADIUS_KM)
        .map((r) => publicView(r, from))
        .sort((a, b) => a.distanceKm - b.distanceKm)
    : [];
  res.json({ radiusKm: RADIUS_KM, total: items.length, items, nearby });
});

// A farmer files a report. Only the rounded (~1 km) location is stored.
router.post(
  '/outbreaks',
  deviceId,
  rateLimit('report', 5, DAY, (r) => r.deviceId),
  (req, res) => {
    const { crop, problem, note, scanId } = req.body || {};
    const lat = parseFloat(req.body && req.body.lat);
    const lng = parseFloat(req.body && req.body.lng);

    if (!crops.some((c) => c.key === crop)) return res.status(400).json({ error: 'bad_crop', message: 'Choose a crop.' });
    if (!problems[problem] || problems[problem].crop !== crop) {
      return res.status(400).json({ error: 'bad_problem', message: 'Choose a problem that belongs to this crop.' });
    }
    if (!validLatLng(lat, lng)) return res.status(400).json({ error: 'bad_location', message: 'Set your location first.' });

    // Link to a scan only if it is really this device's scan of this problem.
    let source = 'manual';
    let linkedScan = null;
    if (scanId) {
      const s = db.prepare('SELECT id, problem_key, status FROM scans WHERE id = ? AND device_id = ?').get(String(scanId), req.deviceId);
      if (s && s.problem_key === problem) { source = 'scan'; linkedScan = s.id; }
    }

    const rlat = roundCoord(lat), rlng = roundCoord(lng);
    // Same farmer, same problem, same ~1 km cell, within a week => already reported
    const dup = db
      .prepare('SELECT id FROM outbreaks WHERE device_id = ? AND problem_key = ? AND lat = ? AND lng = ? AND status = ? AND created_at > ?')
      .get(req.deviceId, problem, rlat, rlng, 'active', Date.now() - 7 * DAY);
    if (dup) return res.status(409).json({ error: 'duplicate', message: 'You already reported this problem for this area this week.' });

    const id = newId();
    db.prepare(
      'INSERT INTO outbreaks (id, device_id, crop, problem_key, lat, lng, source, note, scan_id, status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    ).run(id, req.deviceId, crop, problem, rlat, rlng, source, note ? String(note).slice(0, 200) : null, linkedScan, 'active', Date.now());

    res.status(201).json({ id, source });
  }
);

// The farmer who made a report can mark it as controlled.
router.post('/outbreaks/:id/resolve', deviceId, (req, res) => {
  const r = db.prepare('UPDATE outbreaks SET status = ?, resolved_at = ? WHERE id = ? AND device_id = ? AND status = ?')
    .run('resolved', Date.now(), req.params.id, req.deviceId, 'active');
  if (!r.changes) return res.status(404).json({ error: 'not_found' });
  res.json({ ok: true });
});

// Reports made from this device (so the farmer can resolve them)
router.get('/outbreaks/mine', deviceId, (req, res) => {
  const rows = db
    .prepare('SELECT id, crop, problem_key AS problem, status, source, created_at AS reportedAt FROM outbreaks WHERE device_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.deviceId);
  res.json({ items: rows });
});

module.exports = router;
