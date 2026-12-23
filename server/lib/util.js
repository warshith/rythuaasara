const crypto = require('crypto');

// Every browser gets a random id (kept in localStorage). It lets a farmer see their own
// scans and diary without creating an account. It is never shown to other farmers.
function deviceId(req, res, next) {
  const id = req.get('x-device-id') || '';
  if (!/^[A-Za-z0-9-]{16,64}$/.test(id)) {
    return res.status(400).json({ error: 'bad_device', message: 'Missing device id' });
  }
  req.deviceId = id;
  next();
}

function newId() {
  return crypto.randomBytes(9).toString('base64url');
}

// Very small in-memory rate limiter: max `limit` calls per `windowMs` per key.
function rateLimit(name, limit, windowMs, keyFn) {
  const hits = new Map();
  return (req, res, next) => {
    const key = `${name}:${keyFn(req)}`;
    const now = Date.now();
    const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (arr.length >= limit) {
      return res.status(429).json({ error: 'rate_limited', message: 'Too many requests, please wait a little.' });
    }
    arr.push(now);
    hits.set(key, arr);
    if (hits.size > 5000) hits.delete(hits.keys().next().value);
    next();
  };
}

function wrap(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

const DAY = 24 * 60 * 60 * 1000;

module.exports = { deviceId, newId, rateLimit, wrap, DAY };
