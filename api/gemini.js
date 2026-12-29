// api/gemini.js
// Serverless Function Vercel per RefU (proxy verso Google Gemini API — modelli attivi 2026/2027).

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(200).end();
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const preferredModel = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();

  // Diagnostica da browser:
  // - /api/gemini          -> controlla chiave e modello configurato
  // - /api/gemini?models=1 -> elenca i modelli realmente abilitati sulla tua chiave AI Studio
  if (req.method === 'GET') {
    if (req.query?.models === '1' && apiKey) {
      try {
        const listRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
        );
        const listData = await listRes.json();
        const names = (listData.models || [])
          .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
          .map((m) => m.name.replace(/^models\//, ''));
        return res.status(listRes.status).json({
          ok: listRes.ok,
          preferredModel,
          availableGenerateContentModels: names,
        });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err?.message || 'Errore lista modelli' });
      }
    }

    return res.status(200).json({
      ok: true,
      source: 'refu/api/gemini.js',
      hasApiKey: Boolean(apiKey),
      preferredModel,
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(405).json({
      source: 'refu/api/gemini.js',
      error: 'Method Not Allowed. Use POST.',
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      source: 'refu/api/gemini.js',
      error: 'GEMINI_API_KEY non configurata su Vercel.',
    });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({
      source: 'refu/api/gemini.js',
      error: 'Body JSON non valido.',
    });
  }

  const candidates = Array.from(
    new Set([
      preferredModel,
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
      'gemini-4-neon',
    ])
  );

  let lastStatus = 500;
  let lastPayload = { error: 'Nessun modello Gemini raggiungibile.' };

  for (const model of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await upstream.json();
      if (upstream.ok) {
        return res.status(200).json(data);
      }

      lastStatus = upstream.status;
      lastPayload = {
        source: 'google-gemini-api',
        modelTried: model,
        details: data,
      };

      // Se è 404/400 sul singolo modello prova il successivo; se è 401/403/429 fermati subito
      if (upstream.status !== 404) {
        return res.status(upstream.status).json(lastPayload);
      }
    } catch (err) {
      lastStatus = 500;
      lastPayload = {
        source: 'refu/api/gemini.js',
        modelTried: model,
        error: err?.message || 'Errore di rete verso Google Gemini API',
      };
    }
  }

  return res.status(lastStatus).json(lastPayload);
}
