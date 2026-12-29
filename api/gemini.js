// api/gemini.js
// Serverless Function Vercel per RefU:
// legge automaticamente da Google i modelli realmente abilitati sulla chiave AI Studio
// e fa fallback immediato se un modello restituisce 404.

let cachedModels = null;

async function fetchAvailableModels(apiKey) {
  if (Array.isArray(cachedModels) && cachedModels.length > 0) {
    return cachedModels;
  }

  const listRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  );
  if (!listRes.ok) {
    const errText = await listRes.text();
    throw new Error(`Lista modelli fallita (HTTP ${listRes.status}): ${errText.slice(0, 180)}`);
  }

  const listData = await listRes.json();
  const valid = (listData.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter((name) => /^gemini-/i.test(name) && !/image|tts|audio|live|embedding|vision/i.test(name));

  // Ordina mettendo prima i modelli "flash" più recenti
  const priority = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-2.5-pro',
    'gemini-1.5-flash',
  ];

  const ordered = [
    ...priority.filter((p) => valid.includes(p)),
    ...valid.filter((v) => !priority.includes(v) && /flash/i.test(v)),
    ...valid.filter((v) => !priority.includes(v) && !/flash/i.test(v)),
  ];

  if (!ordered.length) {
    throw new Error('Nessun modello Gemini generateContent abilitato su questa chiave AI Studio.');
  }

  cachedModels = ordered;
  return ordered;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(200).end();
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const envModel = (process.env.GEMINI_MODEL || '').trim();

  // Diagnostica immediata da browser: https://refu-gamma.vercel.app/api/gemini
  if (req.method === 'GET') {
    if (!apiKey) {
      return res.status(200).json({ ok: false, hasApiKey: false, error: 'GEMINI_API_KEY mancante' });
    }
    try {
      const models = await fetchAvailableModels(apiKey);
      return res.status(200).json({
        ok: true,
        source: 'refu/api/gemini.js',
        hasApiKey: true,
        envModel: envModel || null,
        selectedModel: models[0],
        availableModels: models.slice(0, 10),
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        hasApiKey: true,
        error: err?.message || 'Errore verifica modelli',
      });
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
    const discovered = await fetchAvailableModels(apiKey);
    const candidates = Array.from(
      new Set([envModel, ...discovered].filter(Boolean))
    ).slice(0, 5);

    let lastStatus = 500;
    let lastError = { error: 'Nessun modello ha risposto.' };

    for (const model of candidates) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await upstream.json();
      if (upstream.ok) {
        return res.status(200).json({ ...data, _modelUsed: model });
      }

      lastStatus = upstream.status;
      lastError = { source: 'google-gemini-api', modelTried: model, details: data };

      // Se l'errore non è 404 (es. 401/403 chiave errata o 429 quota), inutile provare altri modelli
      if (upstream.status !== 404) {
        return res.status(upstream.status).json(lastError);
      }
    }

    cachedModels = null;
    return res.status(lastStatus).json(lastError);
  } catch (err) {
    cachedModels = null;
    return res.status(500).json({
      source: 'refu/api/gemini.js',
      error: err?.message || 'Errore proxy /api/gemini',
    });
  }
}
