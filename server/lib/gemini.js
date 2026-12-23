// Thin wrapper around the Gemini REST API (no SDK needed).
// Set GEMINI_API_KEY in .env. GEMINI_MODEL can be changed if Google retires a model.

const BASE = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';

class AiError extends Error {
  constructor(code, message, status) {
    super(message);
    this.code = code; // ai_not_configured | ai_quota | ai_bad_key | ai_model | ai_unavailable | ai_bad_output
    this.status = status || 503;
  }
}

function isConfigured() {
  return !!process.env.GEMINI_API_KEY;
}

function modelName() {
  return process.env.GEMINI_MODEL || 'gemini-3.5-flash';
}

async function callOnce(body, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/models/${modelName()}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* keep text */ }
    return { res, json, text };
  } finally {
    clearTimeout(timer);
  }
}

// parts: [{text} | {inline_data:{mime_type,data}}]
// schema: optional response schema (forces JSON output)
async function generate({ parts, system, schema, temperature = 0.2, timeoutMs = 45000 }) {
  if (!isConfigured()) {
    throw new AiError('ai_not_configured', 'GEMINI_API_KEY is not set', 503);
  }
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: { temperature },
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  if (schema) {
    body.generationConfig.responseMimeType = 'application/json';
    body.generationConfig.responseSchema = schema;
  }

  let attempt = 0;
  let out;
  for (;;) {
    try {
      out = await callOnce(body, timeoutMs);
    } catch (e) {
      if (attempt === 0) { attempt++; continue; }
      throw new AiError('ai_unavailable', 'Could not reach the Gemini service', 503);
    }
    const s = out.res.status;
    if ((s === 429 || s === 500 || s === 502 || s === 503) && attempt === 0) {
      attempt++;
      await new Promise((r) => setTimeout(r, 1200));
      continue;
    }
    break;
  }

  const { res, json } = out;
  if (!res.ok) {
    const msg = (json && json.error && json.error.message) || `HTTP ${res.status}`;
    if (res.status === 429) throw new AiError('ai_quota', msg, 429);
    if (res.status === 400 && /api key/i.test(msg)) throw new AiError('ai_bad_key', msg, 503);
    if (res.status === 401 || res.status === 403) throw new AiError('ai_bad_key', msg, 503);
    if (res.status === 404) throw new AiError('ai_model', msg, 503);
    throw new AiError('ai_unavailable', msg, 503);
  }

  const cand = json && json.candidates && json.candidates[0];
  const textOut = cand && cand.content && cand.content.parts
    ? cand.content.parts.map((p) => p.text || '').join('')
    : '';
  if (!textOut) {
    throw new AiError('ai_bad_output', 'The AI returned an empty answer (it may have been blocked)', 502);
  }
  if (!schema) return textOut.trim();
  try {
    return JSON.parse(textOut);
  } catch {
    throw new AiError('ai_bad_output', 'The AI answer was not valid JSON', 502);
  }
}

// On start-up, check that the key works and the model exists. Only logs.
async function selfCheck() {
  if (!isConfigured()) {
    console.log('[gemini] No GEMINI_API_KEY found - AI scan and assistant will show a "not connected" message.');
    return;
  }
  try {
    // A real (tiny) request: the model list can include names that are closed to new keys.
    await generate({ parts: [{ text: 'Reply with the single word: ok' }], timeoutMs: 20000 });
    console.log(`[gemini] Connected. Using model ${modelName()}`);
  } catch (e) {
    console.log(`[gemini] Check failed (${e.code}): ${String(e.message).slice(0, 220)}`);
    if (e.code === 'ai_model') {
      try {
        const res = await fetch(`${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY } });
        const data = await res.json();
        const flash = (data.models || []).map((m) => m.name.replace('models/', '')).filter((n) => /flash/.test(n) && !/(image|tts|live|preview|omni|transcribe)/.test(n)).slice(0, 8);
        console.log(`[gemini] Set GEMINI_MODEL in .env to one of: ${flash.join(', ')}`);
      } catch { /* ignore */ }
    }
  }
}

module.exports = { generate, isConfigured, modelName, selfCheck, AiError };
