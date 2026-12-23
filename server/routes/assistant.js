const express = require('express');
const gemini = require('../lib/gemini');
const { crops, problems } = require('../data/knowledge');
const { deviceId, rateLimit, wrap } = require('../lib/util');

const router = express.Router();
const limit = rateLimit('ai', 40, 60 * 60 * 1000, (r) => r.deviceId);

// Compact, English-only summary of the knowledge base for the model to lean on.
function kbSummary(cropKey) {
  const list = cropKey ? crops.filter((c) => c.key === cropKey) : crops;
  return list
    .map((c) => `${c.name.en}:\n` + c.problems.map((k) => `  - ${k} (${problems[k].name.en}): ${problems[k].visual}`).join('\n'))
    .join('\n');
}

// Basic fallback used when Gemini is not connected: match words against each problem's keywords.
function keywordMatch(text, cropKey) {
  const t = text.toLowerCase();
  const scored = [];
  for (const [key, p] of Object.entries(problems)) {
    if (cropKey && p.crop !== cropKey) continue;
    let score = 0;
    for (const w of [...p.keywords.en, ...p.keywords.te]) if (t.includes(w.toLowerCase())) score++;
    for (const w of [p.name.en, p.name.te]) if (t.includes(w.toLowerCase())) score += 3;
    const cropNames = crops.find((c) => c.key === p.crop).name;
    if (t.includes(cropNames.en.toLowerCase().split(' ')[0]) || t.includes(cropNames.te.split(' ')[0])) score += 1;
    if (score > 1) scored.push({ key, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, 3).map((s) => s.key);
}

router.post('/assistant', deviceId, limit, wrap(async (req, res) => {
  const b = req.body || {};
  const message = String(b.message || '').trim().slice(0, 600);
  const lang = b.lang === 'en' ? 'en' : 'te';
  const crop = crops.some((c) => c.key === b.crop) ? b.crop : null;
  if (!message) return res.status(400).json({ error: 'empty', message: 'Please say or type your question.' });

  if (!gemini.isConfigured()) {
    const keys = keywordMatch(message, crop);
    return res.json({ mode: 'basic', reply: '', problems: keys, needsPhoto: keys.length === 0 });
  }

  const history = (Array.isArray(b.history) ? b.history : []).slice(-6)
    .map((m) => `${m.role === 'assistant' ? 'Assistant' : 'Farmer'}: ${String(m.text || '').slice(0, 400)}`)
    .join('\n');

  const system = `You are RythuAasara, a calm, practical farming helper for small farmers in Andhra Pradesh and Telangana, India.
You only help with four crops: paddy (rice), chilli, cotton and tomato, and with these known problems:
${kbSummary(crop)}

How to answer:
- Reply in ${lang === 'te' ? 'simple, spoken Telugu (తెలుగు) - short sentences, everyday farmer words, no difficult scientific terms. Keep chemical product names in English letters.' : 'simple, clear English with short sentences'}.
- Keep the reply under 90 words. Ask at most ONE follow-up question if you need more detail (which crop? which part of the plant? since when?).
- From what the farmer describes, name the most likely problem(s) from the list above using the keys in "problems". If the description does not clearly match, say you are not sure and suggest taking a clear photo for the Scan page. Never invent diseases or products.
- Do not give exact pesticide doses; tell the farmer the Scan/Result page has the detailed treatment, and to read the product label and ask the local agriculture officer (Rythu Bharosa Kendra) before spraying.
- If the question is not about farming these four crops, politely say you can only help with paddy, chilli, cotton and tomato.
Respond only with JSON.`;

  const out = await gemini.generate({
    system,
    parts: [{ text: `${history ? history + '\n' : ''}Farmer: ${message}` }],
    schema: {
      type: 'OBJECT',
      properties: {
        reply: { type: 'STRING' },
        problems: { type: 'ARRAY', items: { type: 'STRING' } },
        needs_photo: { type: 'BOOLEAN' },
      },
      required: ['reply', 'problems', 'needs_photo'],
    },
    temperature: 0.3,
  });

  const keys = (Array.isArray(out.problems) ? out.problems : []).filter((k) => problems[k]).slice(0, 3);
  res.json({ mode: 'ai', reply: String(out.reply || ''), problems: keys, needsPhoto: !!out.needs_photo });
}));

router.post('/translate', deviceId, limit, wrap(async (req, res) => {
  const text = String((req.body && req.body.text) || '').trim().slice(0, 1500);
  const to = req.body && req.body.to === 'en' ? 'en' : 'te';
  if (!text) return res.status(400).json({ error: 'empty', message: 'Type or paste some text to translate.' });
  if (!gemini.isConfigured()) {
    return res.status(503).json({ error: 'ai_not_configured', message: 'Translation service is not connected yet.' });
  }
  const out = await gemini.generate({
    parts: [{ text: `Translate the text below into ${to === 'te' ? 'natural, simple Telugu (తెలుగు)' : 'simple English'}. Keep numbers, units and product names. Return only the translation, nothing else.\n\n${text}` }],
    temperature: 0.1,
  });
  res.json({ text: out, to });
}));

module.exports = router;
