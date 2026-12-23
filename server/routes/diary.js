const express = require('express');
const db = require('../db');
const { crops, problems } = require('../data/knowledge');
const { deviceId, newId } = require('../lib/util');

const router = express.Router();
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

router.get('/diary', deviceId, (req, res) => {
  const items = db
    .prepare('SELECT id, plot, crop, kind, problem_key AS problem, product, note, entry_date AS date, followup_date AS followup, followup_done AS done, scan_id AS scanId FROM diary WHERE device_id = ? ORDER BY entry_date DESC, created_at DESC LIMIT 200')
    .all(req.deviceId);
  res.json({ items });
});

router.post('/diary', deviceId, (req, res) => {
  const b = req.body || {};
  const plot = String(b.plot || '').trim().slice(0, 40);
  if (!plot) return res.status(400).json({ error: 'bad_plot', message: 'Give the plot a name.' });
  if (!crops.some((c) => c.key === b.crop)) return res.status(400).json({ error: 'bad_crop', message: 'Choose a crop.' });
  if (!['scan', 'spray', 'note'].includes(b.kind)) return res.status(400).json({ error: 'bad_kind' });
  if (b.problem && (!problems[b.problem] || problems[b.problem].crop !== b.crop)) {
    return res.status(400).json({ error: 'bad_problem', message: 'That problem does not belong to this crop.' });
  }
  if (!isDate(b.date)) return res.status(400).json({ error: 'bad_date', message: 'Choose a valid date.' });
  if (b.followup && !isDate(b.followup)) return res.status(400).json({ error: 'bad_date', message: 'Choose a valid follow-up date.' });

  let scanId = null;
  if (b.scanId) {
    const s = db.prepare('SELECT id FROM scans WHERE id = ? AND device_id = ?').get(String(b.scanId), req.deviceId);
    if (s) scanId = s.id;
  }
  const id = newId();
  db.prepare(
    'INSERT INTO diary (id, device_id, plot, crop, kind, problem_key, product, note, entry_date, followup_date, followup_done, scan_id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)'
  ).run(id, req.deviceId, plot, b.crop, b.kind, b.problem || null,
    b.product ? String(b.product).slice(0, 80) : null,
    b.note ? String(b.note).slice(0, 300) : null,
    b.date, b.followup || null, 0, scanId, Date.now());
  res.status(201).json({ id });
});

router.patch('/diary/:id', deviceId, (req, res) => {
  const done = req.body && req.body.done ? 1 : 0;
  const r = db.prepare('UPDATE diary SET followup_done = ? WHERE id = ? AND device_id = ?').run(done, req.params.id, req.deviceId);
  if (!r.changes) return res.status(404).json({ error: 'not_found' });
  res.json({ ok: true });
});

router.delete('/diary/:id', deviceId, (req, res) => {
  const r = db.prepare('DELETE FROM diary WHERE id = ? AND device_id = ?').run(req.params.id, req.deviceId);
  if (!r.changes) return res.status(404).json({ error: 'not_found' });
  res.json({ ok: true });
});

module.exports = router;
