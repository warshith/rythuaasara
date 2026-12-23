const db = require('../db');
const { distanceKm, displayOffset } = require('./geo');
const { DAY } = require('./util');

const RADIUS_KM = 3;          // nearby-alert radius
const CONFIRM_DEVICES = 3;    // this many different farmers within 3 km = "confirmed"
const CONFIRM_WINDOW = 14 * DAY;
const SHOW_WINDOW = 30 * DAY; // older reports drop off the map

// Return outbreak reports with a computed status:
//   reported  - fewer than 3 different farmers reported this problem within 3 km (last 14 days)
//   confirmed - 3 or more different farmers did
//   resolved  - the reporting farmer marked it as controlled
function loadOutbreaks({ crop, problem, includeOld = false } = {}) {
  const since = Date.now() - (includeOld ? 365 * DAY : SHOW_WINDOW);
  let sql = 'SELECT * FROM outbreaks WHERE created_at >= ?';
  const args = [since];
  if (crop) { sql += ' AND crop = ?'; args.push(crop); }
  if (problem) { sql += ' AND problem_key = ?'; args.push(problem); }
  sql += ' ORDER BY created_at DESC LIMIT 1000';
  const rows = db.prepare(sql).all(...args);

  const recentActive = rows.filter(
    (r) => r.status === 'active' && Date.now() - r.created_at <= CONFIRM_WINDOW
  );

  return rows.map((r) => {
    let status = 'resolved';
    if (r.status === 'active') {
      const devices = new Set();
      for (const o of recentActive) {
        if (o.problem_key === r.problem_key && distanceKm(r.lat, r.lng, o.lat, o.lng) <= RADIUS_KM) {
          devices.add(o.device_id);
        }
      }
      status = devices.size >= CONFIRM_DEVICES ? 'confirmed' : 'reported';
    }
    return { ...r, computed: status, farmers: undefined };
  });
}

// What the public sees: no device id, no exact coordinates.
function publicView(r, from) {
  const off = displayOffset(r.id);
  const out = {
    id: r.id,
    crop: r.crop,
    problem: r.problem_key,
    status: r.computed,
    source: r.source,
    reportedAt: r.created_at,
    lat: r.lat + off.dLat,
    lng: r.lng + off.dLng,
  };
  if (from) out.distanceKm = Math.round(distanceKm(from.lat, from.lng, r.lat, r.lng) * 10) / 10;
  return out;
}

module.exports = { loadOutbreaks, publicView, RADIUS_KM };
