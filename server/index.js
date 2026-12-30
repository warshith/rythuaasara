require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const path = require('path');
const express = require('express');
const gemini = require('./lib/gemini');
const { crops, problems } = require('./data/knowledge');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, '..');

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// Basic security headers (no inline scripts are used by the site)
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  // OpenStreetMap tile servers refuse requests with no Referer, so send the origin only.
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.set('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(self)');
  next();
});

// --- API ---------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ ok: true, ai: gemini.isConfigured(), model: gemini.isConfigured() ? gemini.modelName() : null });
});
app.get('/api/knowledge', (req, res) => res.json({ crops, problems }));
app.use('/api', require('./routes/scan'));
app.use('/api', require('./routes/weather'));
app.use('/api', require('./routes/outbreaks'));
app.use('/api', require('./routes/notifications'));
app.use('/api', require('./routes/assistant'));
app.use('/api', require('./routes/diary'));
app.use('/api', (req, res) => res.status(404).json({ error: 'not_found', message: 'Unknown API route' }));

// --- Static files ------------------------------------------------------
app.use('/vendor/leaflet', express.static(path.join(ROOT, 'node_modules', 'leaflet', 'dist')));
app.use('/uploads', express.static(path.join(ROOT, 'data', 'uploads'), { maxAge: '7d', index: false }));
app.use(express.static(path.join(ROOT, 'public'), { extensions: ['html'] }));

// --- Errors ------------------------------------------------------------
app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'too_big', message: 'Photo is too large (max 8 MB).' });
  }
  if (err && err.code && String(err.code).startsWith('ai_')) {
    return res.status(err.status || 503).json({ error: err.code, message: err.message });
  }
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({ error: 'bad_json', message: 'Bad request.' });
  }
  console.error(err);
  res.status(500).json({ error: 'server_error', message: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`RythuAasara running at http://localhost:${PORT}`);
  gemini.selfCheck();
});
