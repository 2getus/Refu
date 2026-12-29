// api/gemini.js
// Serverless Function Vercel per RefU con auto-discovery del modello attivo sulla chiave AI Studio.

let cachedResolvedModel = null;

async function pickBestAvailableModel(apiKey) {
  if (cachedResolvedModel) return cachedResolvedModel;

  const listRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  );
  if (!listRes.ok) {
    const errBody = await listRes.text();
    throw new Error(`Impossibile leggere lista modelli (HTTP ${listRes.status}): ${errBody.slice(0, 180)}`);
  }

  const listData = await listRes.json();
  const supported = (listData.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter(Boolean);

  if (!supported.length) {
    throw new Error('Nessun modello generateContent abilitato su questa chiave AI Studio.');
  }

  // Ordine di preferenza tra i modelli realmente restituiti da Google per la tua chiave
  const preferredOrder = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-3-flash-preview',
    'gemini-2.5-pro',
  ];

  for (const p of preferredOrder) {
    if (supported.includes(p)) {
      cachedResolvedModel = p;
      return p;
    }
  }

  // Fallback generico: primo modello "flash" disponibile, altrimenti il primo della lista
  const anyFlash = supported.find((name) => /gemini.*flash/i.test(name) && !/image|tts|audio|live/i.test(name));
  cachedResolvedModel = anyFlash || supported[0];
  return cachedResolvedModel;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(200).end();
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const envModel = (process.env.GEMINI_MODEL || '').trim();

  if (req.method === 'GET') {
    if (!apiKey) {
      return res.status(200).json({ ok: false, hasApiKey: false, error: 'GEMINI_API_KEY mancante' });
    }
    try {
      const resolved = envModel || (await pickBestAvailableModel(apiKey));
      return res.status(200).json({
        ok: true,
        source: 'refu/api/gemini.js',
        hasApiKey: true,
        resolvedModel: resolved,
      });
    } catch (err) {
      return res.status(500).json({ ok: false, hasApiKey: true, error: err?.message });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY non configurata su Vercel.' });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: 'Body JSON non valido.' });
  }

  try {
    const model = envModel || (await pickBestAvailableModel(apiKey));
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      // Se il modello in cache/env dà 404, azzera la cache per il prossimo tentativo
      if (upstream.status === 404) cachedResolvedModel = null;
      return res.status(upstream.status).json({
        source: 'google-gemini-api',
        modelUsed: model,
        details: data,
      });
    }

    return res.status(200).json({ ...data, _modelUsed: model });
  } catch (err) {
    return res.status(500).json({
      source: 'refu/api/gemini.js',
      error: err?.message || 'Errore proxy /api/gemini',
    });
  }
}
