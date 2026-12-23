const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const db = require('../db');
const gemini = require('../lib/gemini');
const { crops, problems } = require('../data/knowledge');
const { deviceId, newId, rateLimit, wrap } = require('../lib/util');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } });
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'data', 'uploads');

// Confidence the model must reach before we call something "detected".
const MIN_CONFIDENCE = 0.6;

// Detect the real file type from the first bytes - never trust the file name.
function sniffImage(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: 'image/png', ext: 'png' };
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return { mime: 'image/webp', ext: 'webp' };
  return null;
}

function buildPrompt(cropKey, lang) {
  const crop = crops.find((c) => c.key === cropKey);
  const list = crop.problems
    .map((k) => `- ${k}: ${problems[k].name.en}. Look for: ${problems[k].visual}`)
    .join('\n');
  const keys = crop.problems;
  const prompt = `You are a plant-health assistant helping a farmer in Andhra Pradesh / Telangana, India.
The farmer says this photo shows a ${crop.name.en} plant.

You may only choose between these known problems for ${crop.name.en}:
${list}

Look at the photo carefully and decide a "verdict":
- one of the problem keys above, if the visible signs clearly match it;
- "healthy" if the plant part looks healthy;
- "other_problem" if it looks diseased/damaged but does not match any listed problem (for example nutrient deficiency, sun scorch, or a different disease);
- "unclear" if the photo is too blurry, too dark, too far away, or does not show the affected part well enough to decide;
- "not_a_plant" if the photo is not of a plant;
- "different_crop" if it is clearly a different crop than ${crop.name.en}.

Rules:
- Be honest. If you are not sure, lower the confidence or say "unclear". Never force a match.
- "confidence" is a number from 0 to 1: how sure you are about the verdict.
- "alternatives" lists up to 2 other possible problem keys from the list with their confidence (can be empty).
- "signs" lists 1 to 3 short things you can actually SEE in this photo that led to your verdict. Do not describe things that are not visible.
- "photo_tip" is one short tip for a better photo, only if the verdict is unclear or confidence is below 0.7; otherwise an empty string.
- Write "signs" and "photo_tip" in ${lang === 'te' ? 'simple spoken Telugu (తెలుగు) that a farmer can understand' : 'simple English'}.
Respond only with JSON.`;
  return { prompt, keys };
}

function schemaFor(keys) {
  return {
    type: 'OBJECT',
    properties: {
      verdict: { type: 'STRING', enum: [...keys, 'healthy', 'other_problem', 'unclear', 'not_a_plant', 'different_crop'] },
      confidence: { type: 'NUMBER' },
      alternatives: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: { key: { type: 'STRING', enum: keys }, confidence: { type: 'NUMBER' } },
          required: ['key', 'confidence'],
        },
      },
      signs: { type: 'ARRAY', items: { type: 'STRING' } },
      photo_tip: { type: 'STRING' },
    },
    required: ['verdict', 'confidence', 'alternatives', 'signs', 'photo_tip'],
  };
}

router.post(
  '/scan',
  deviceId,
  rateLimit('scan', 20, 60 * 60 * 1000, (r) => r.deviceId),
  upload.single('image'),
  wrap(async (req, res) => {
    const crop = String(req.body.crop || '');
    const lang = req.body.lang === 'te' ? 'te' : 'en';
    if (!crops.some((c) => c.key === crop)) {
      return res.status(400).json({ error: 'bad_crop', message: 'Please choose one of the four crops.' });
    }
    if (!req.file) return res.status(400).json({ error: 'no_image', message: 'No image received.' });
    const kind = sniffImage(req.file.buffer);
    if (!kind) return res.status(400).json({ error: 'bad_image', message: 'Please upload a JPG, PNG or WebP photo.' });

    if (!gemini.isConfigured()) {
      return res.status(503).json({ error: 'ai_not_configured', message: 'AI service is not connected yet.' });
    }

    const { prompt, keys } = buildPrompt(crop, lang);
    const ai = await gemini.generate({
      parts: [
        { text: prompt },
        { inline_data: { mime_type: kind.mime, data: req.file.buffer.toString('base64') } },
      ],
      schema: schemaFor(keys),
      temperature: 0.1,
    });

    // Never trust the model blindly: clamp and validate what it returned.
    let conf = Math.max(0, Math.min(1, Number(ai.confidence) || 0));
    const verdict = String(ai.verdict);
    const alternatives = (Array.isArray(ai.alternatives) ? ai.alternatives : [])
      .filter((a) => keys.includes(a.key) && a.key !== verdict)
      .map((a) => ({ key: a.key, confidence: Math.max(0, Math.min(1, Number(a.confidence) || 0)) }))
      .slice(0, 2);

    let status, problem = null;
    if (keys.includes(verdict)) {
      problem = verdict;
      status = conf >= MIN_CONFIDENCE ? 'detected' : 'uncertain';
    } else if (verdict === 'healthy') status = conf >= MIN_CONFIDENCE ? 'healthy' : 'uncertain';
    else if (verdict === 'not_a_plant') status = 'not_plant';
    else if (verdict === 'different_crop') status = 'wrong_crop';
    else if (verdict === 'other_problem') status = 'other_problem';
    else status = 'uncertain';

    const id = newId();
    const file = `${id}.${kind.ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, file), req.file.buffer);

    const result = {
      scanId: id,
      crop,
      status,
      problem,
      confidence: Math.round(conf * 100) / 100,
      alternatives,
      signs: (Array.isArray(ai.signs) ? ai.signs : []).map(String).slice(0, 3),
      photoTip: String(ai.photo_tip || ''),
      image: `/uploads/${file}`,
      createdAt: Date.now(),
    };
    db.prepare(
      'INSERT INTO scans (id, device_id, crop, status, problem_key, confidence, image, result, created_at) VALUES (?,?,?,?,?,?,?,?,?)'
    ).run(id, req.deviceId, crop, status, problem, result.confidence, result.image, JSON.stringify(result), result.createdAt);

    res.json(result);
  })
);

// This device's recent scans
router.get('/scans', deviceId, (req, res) => {
  const rows = db
    .prepare('SELECT result FROM scans WHERE device_id = ? ORDER BY created_at DESC LIMIT 20')
    .all(req.deviceId);
  res.json({ items: rows.map((r) => JSON.parse(r.result)) });
});

// One scan (only for the device that made it)
router.get('/scans/:id', deviceId, (req, res) => {
  const row = db.prepare('SELECT result FROM scans WHERE id = ? AND device_id = ?').get(req.params.id, req.deviceId);
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.json(JSON.parse(row.result));
});

module.exports = router;
