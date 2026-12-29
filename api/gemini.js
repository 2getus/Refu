// api/gemini.js
// Serverless Function Vercel per RefU — auto-discovery future-proof con priorità ai modelli flash/flash-lite (quote più alte).

const CACHE_TTL_MS = 60 * 60 * 1000;
let cachedModels = null;
let cacheTimestamp = 0;

function extractVersionNumber(name) {
  const m = String(name || '').match(/gemini-(\d+(?:\.\d+)?)/i);
  return m ? parseFloat(m[1]) : 0;
}

function getTierScore(name) {
  const n = String(name || '').toLowerCase();
  if (n.includes('flash-lite') || n.includes('lite')) return 4; // quota più alta e massima velocità
  if (n.includes('flash')) return 3;
  if (n.includes('pro')) return 1;
  return 0; // modelli sperimentali/speciali spesso con quota 0 su Free Tier
}

function isStableModel(name) {
  return !/(preview|exp|experimental|alpha|beta|tuning)/i.test(String(name || ''));
}

function isLatestAlias(name) {
  return /^gemini-flash-(lite-)?latest$/i.test(String(name || ''));
}

async function safeJson(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { rawText: text.slice(0, 300) };
  }
}

async function fetchBestModelsDynamically(apiKey) {
  const now = Date.now();
  if (Array.isArray(cachedModels) && cachedModels.length > 0 && now - cacheTimestamp < CACHE_TTL_MS) {
    return cachedModels;
  }

  const listRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
    { signal: AbortSignal.timeout(5000) }
  );
  const listData = await safeJson(listRes);

  if (!listRes.ok) {
    throw new Error(`Lista modelli fallita (HTTP ${listRes.status}): ${JSON.stringify(listData).slice(0, 180)}`);
  }

  const textModels = (listData.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter(
      (name) =>
        /^gemini-/i.test(name) &&
        !/(image|imagen|veo|tts|audio|live|embedding|vision|robotics|computer-use|deep-research|aqa)/i.test(
          name
        )
    );

  // Priorità:
  // 1. Tier flash-lite / flash PRIMA dei modelli senza tier flash (evita modelli a quota 0 sul Free Tier)
  // 2. Alias ufficiali -latest
  // 3. Modelli stabili prima di preview
  // 4. Versione numerica più alta
  const ordered = [...textModels].sort((a, b) => {
    const tierDiff = getTierScore(b) - getTierScore(a);
    if (tierDiff !== 0) return tierDiff;

    const aliasDiff = Number(isLatestAlias(b)) - Number(isLatestAlias(a));
    if (aliasDiff !== 0) return aliasDiff;

    const stableDiff = Number(isStableModel(b)) - Number(isStableModel(a));
    if (stableDiff !== 0) return stableDiff;

    const verDiff = extractVersionNumber(b) - extractVersionNumber(a);
    if (verDiff !== 0) return verDiff;

    const pinnedA = /-\d{3,}$/.test(a) ? 1 : 0;
    const pinnedB = /-\d{3,}$/.test(b) ? 1 : 0;
    return pinnedA - pinnedB;
  });

  if (!ordered.length) {
    throw new Error('Nessun modello Gemini testuale abilitato su questa chiave AI Studio.');
  }

  cachedModels = ordered;
  cacheTimestamp = now;
  return ordered;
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
      const models = await fetchBestModelsDynamically(apiKey);
      return res.status(200).json({
        ok: true,
        source: 'refu/api/gemini.js',
        hasApiKey: true,
        mode: envModel ? `pinned (${envModel})` : 'auto-latest',
        selectedModel: envModel || models[0],
        fallbackOrder: models.slice(0, 6),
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
    const discovered = await fetchBestModelsDynamically(apiKey);
    const candidates = Array.from(
      new Set([envModel, ...discovered].filter(Boolean))
    ).slice(0, 4);

    let lastStatus = 500;
    let lastError = { error: 'Nessun modello ha risposto.' };

    for (const model of candidates) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      try {
        const upstream = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(7000),
        });

        const data = await safeJson(upstream);
        if (upstream.ok) {
          return res.status(200).json({ ...data, _modelUsed: model });
        }

        lastStatus = upstream.status;
        lastError = {
          source: 'google-gemini-api',
          modelTried: model,
          message: data?.error?.message || `HTTP ${upstream.status}`,
          details: data,
        };

        if (![404, 429, 500, 503].includes(upstream.status)) {
          return res.status(upstream.status).json(lastError);
        }
      } catch (innerErr) {
        lastStatus = 504;
        lastError = {
          source: 'refu/api/gemini.js',
          modelTried: model,
          error: innerErr?.message || 'Timeout verso Google Gemini API',
        };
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
