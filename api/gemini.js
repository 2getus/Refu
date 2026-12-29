// api/gemini.js
// Serverless Function Vercel per RefU — 100% future-proof (nessun numero di versione hardcoded).
// Interroga automaticamente Google per i modelli attivi sulla chiave, li ordina per versione
// più recente (stabili prima, flash -> flash-lite -> pro) e gestisce il fallback su 404/429/500/503.

const CACHE_TTL_MS = 60 * 60 * 1000; // ricontrolla la lista modelli ogni ora
let cachedModels = null;
let cacheTimestamp = 0;

function extractVersionNumber(name) {
  const m = String(name || '').match(/gemini-(\d+(?:\.\d+)?)/i);
  return m ? parseFloat(m[1]) : 0;
}

function getTierScore(name) {
  const n = String(name || '').toLowerCase();
  if (n.includes('flash') && !n.includes('lite')) return 3; // miglior equilibrio velocità/qualità
  if (n.includes('flash-lite') || n.includes('lite')) return 2; // ottimo fallback rapido
  if (n.includes('pro')) return 1; // più lento, buon fallback di riserva
  return 0;
}

function isStableModel(name) {
  return !/(preview|exp|experimental|alpha|beta|tuning)/i.test(String(name || ''));
}

function isLatestAlias(name) {
  return /^gemini-flash-latest$/i.test(String(name || ''));
}

async function fetchBestModelsDynamically(apiKey) {
  const now = Date.now();
  if (Array.isArray(cachedModels) && cachedModels.length > 0 && now - cacheTimestamp < CACHE_TTL_MS) {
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

  // Ordinamento completamente dinamico:
  // 1. Alias ufficiale "gemini-flash-latest" (se presente sulla chiave)
  // 2. Modelli stabili prima di preview/experimental
  // 3. Versione numerica più alta (es. 4.5 > 3.8 > 2.5)
  // 4. Tier (flash > flash-lite > pro)
  // 5. Nome pulito (senza suffissi data/revisione tipo -001) prima dei pinnati
  const ordered = [...textModels].sort((a, b) => {
    const aliasDiff = Number(isLatestAlias(b)) - Number(isLatestAlias(a));
    if (aliasDiff !== 0) return aliasDiff;

    const stableDiff = Number(isStableModel(b)) - Number(isStableModel(a));
    if (stableDiff !== 0) return stableDiff;

    const verDiff = extractVersionNumber(b) - extractVersionNumber(a);
    if (verDiff !== 0) return verDiff;

    const tierDiff = getTierScore(b) - getTierScore(a);
    if (tierDiff !== 0) return tierDiff;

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
  const envModel = (process.env.GEMINI_MODEL || '').trim(); // opzionale: solo se vuoi forzarne uno da Vercel

  // Diagnostica da browser: https://refu-gamma.vercel.app/api/gemini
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
    ).slice(0, 6);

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

      // Passa subito al modello successivo se non trovato (404), sovraccarico (500/503) o rate-limit (429)
      if (![404, 429, 500, 503].includes(upstream.status)) {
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
