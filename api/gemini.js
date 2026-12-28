// api/gemini.js
// Serverless Function Vercel per RefU (proxy verso Google Gemini API con fallback modello + diagnostica GET).

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    return res.status(200).end();
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const preferredModel = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

  // Diagnostica rapida aprendo /api/gemini dal browser
  if (req.method === 'GET') {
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
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash',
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

      // Se non è 404 (es. 401/403 chiave errata o 429 quota), fermati subito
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
