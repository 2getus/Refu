// src/engine/aiAnamnesis.js
// Doppia lettura anamnestica per RefU (architettura XWAY):
// 1) Lettura Internista (universale, stile Harrison): chi abbiamo davanti, ZERO PI-RADS.
// 2) Lettura Specialistica (condizionata al modulo attivo): cosa vuole da noi in base al contesto.

function normalizeText(rawText = '') {
  return String(rawText || '').replace(/\s+/g, ' ').trim();
}

function getModuleMeta(activeModule) {
  const id = String(activeModule?.id || '').toLowerCase();
  const specialty = String(activeModule?.specialty || '').toLowerCase();
  const label =
    activeModule?.label || activeModule?.title || 'visita/esame ambulatoriale';
  const requiredParameters = Array.isArray(activeModule?.requiredParameters)
    ? activeModule.requiredParameters
    : [];
  const promptRules = Array.isArray(activeModule?.promptRules)
    ? activeModule.promptRules
    : [];

  const isUrology =
    specialty.includes('urolog') ||
    /(urolog|cistoscopi|cystoscop|prostata|vescic|rene|renale|androlog|biops)/.test(
      `${id} ${label}`.toLowerCase()
    );

  return { id, specialty, label, requiredParameters, promptRules, isUrology };
}

function extractLocalInternist(text) {
  const allergies = [];
  const allergyMatch = text.match(/allergi[ae]\s*(?:a|ad|:)?\s*([^.;\n]{3,80})/i);
  if (allergyMatch) allergies.push(allergyMatch[1].trim());

  const meds = [];
  if (
    /(warfarin|coumadin|sintrom|nao|doac|apixaban|eliquis|rivaroxaban|xarelto|edoxaban|lixiana|dabigatran|pradaxa)/i.test(
      text
    )
  ) {
    meds.push('anticoagulanti');
  }
  if (
    /(cardioaspirina|aspirina|asa\b|clopidogrel|plavix|ticagrelor|brilique|antiaggregant)/i.test(
      text
    )
  ) {
    meds.push('antiaggreganti');
  }

  const risks = [];
  if (/ex[\s-]?fumator[ie]/i.test(text)) risks.push('ex-fumatore');
  else if (/fumator[ie]|tabagism/i.test(text)) risks.push('fumatore');
  if (/diabet/i.test(text)) risks.push('diabete');
  if (/ipertension|ipa\b/i.test(text)) risks.push('ipertensione');
  if (/irc\b|insufficienza\s+renale/i.test(text)) risks.push('IRC');
  if (/fibrillazione\s+atriale|\bfa\b|cardiopati/i.test(text)) {
    risks.push('cardiopatia/FA');
  }
  if (/bpco|asma/i.test(text)) risks.push('pneumopatia');

  const surgeries =
    text.match(
      /(?:intervent[oi]|ricover[oi]|chirurgi[ae]|resezion[ei]|prostatectomi[ae]|nefrectomi[ae]|turb[t]?|turp)[^.;\n]{0,70}/gi
    ) || [];

  return {
    profile: risks.length ? risks.join(', ') : 'non specificato nei documenti',
    medications: meds.length ? meds.join(', ') : 'verificare terapia in atto',
    allergies: allergies.length ? allergies.join(', ') : 'non segnalate',
    history: [...new Set(surgeries.map((s) => s.trim()))],
  };
}

function extractLocalSpecialtyBrief(text, meta) {
  if (!meta.isUrology) {
    return {
      focus: `Inquadramento generale per ${meta.label}`,
      alerts: [],
      exams: [],
    };
  }

  const exams =
    text.match(
      /(?:psa(?:\s+totale)?|psad|pi-?rads|urinocoltura|citologi[ae]|rpm|residuo)[^.;\n]{0,75}/gi
    ) || [];
  const history =
    text.match(
      /(?:biopsi[ae]|turb[t]?|bcg|instillazion[ie]|pta|pt[1-4]|cis\b|isup|gleason)[^.;\n]{0,75}/gi
    ) || [];

  return {
    focus: 'Lettura urologica (EAU / quesito in visita)',
    alerts: [...new Set(history.map((h) => h.trim()))],
    exams: [...new Set(exams.map((e) => e.trim()))],
  };
}

async function callGeminiJson(prompt) {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
    }),
  });
  if (!res.ok) throw new Error('Proxy AI non disponibile');
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return JSON.parse(text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
}

/**
 * Lettura 1 — Internista (universale, stile Harrison): chi abbiamo davanti.
 * Esclude volutamente PI-RADS e logiche d'organo specialistiche.
 */
export async function buildInternistAnamnesis(rawText = '') {
  const clean = normalizeText(rawText);
  const fallback = extractLocalInternist(clean);
  if (!clean) return fallback;

  const prompt =
    'Sei un internista (impostazione stile Harrison). Rispondi SOLO a: chi abbiamo davanti? ' +
    'Estrai comorbidità, chirurgia pregressa, allergie, familiarità, terapie d’organo (anticoagulanti/antiaggreganti) e fattori di rischio. ' +
    'NON includere PI-RADS né valutazioni specialistiche d’organo. ' +
    'Rispondi SOLO in JSON valido: {"profile":"","medications":"","allergies":"","history":[]}\n\n' +
    `DOCUMENTI:\n${clean.slice(0, 12000)}`;

  try {
    const parsed = await callGeminiJson(prompt);
    return {
      profile: String(parsed.profile || fallback.profile).trim(),
      medications: String(parsed.medications || fallback.medications).trim(),
      allergies: String(parsed.allergies || fallback.allergies).trim(),
      history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
    };
  } catch {
    return fallback;
  }
}

/**
 * Lettura 2 — Specialistica (condizionata al modulo attivo): cosa vuole da noi.
 */
export async function buildSpecialtyBrief(rawText = '', activeModule = null) {
  const clean = normalizeText(rawText);
  const meta = getModuleMeta(activeModule);
  const fallback = extractLocalSpecialtyBrief(clean, meta);
  if (!clean) return fallback;

  const domainRule = meta.isUrology
    ? 'Ambito urologico (linee guida EAU): evidenzia PSA/trend/PSAD, pregresse biopsie/TURB/instillazioni, rischio NMIBC/PCa e l’eventuale PI-RADS già presente nei file (senza riclassificare imaging).'
    : `Ambito "${meta.label}": evidenzia solo quesito, precedenti e parametri pertinenti al modulo senza inventare nulla.`;

  const prompt =
    `Sei uno specialista per "${meta.label}". Rispondi SOLO a: cosa vuole da noi questa persona in visita? ` +
    `${domainRule} ` +
    (meta.requiredParameters.length
      ? `Parametri del modulo: ${meta.requiredParameters.join(' | ')}. `
      : '') +
    'Rispondi SOLO in JSON valido: {"focus":"","alerts":[],"exams":[]}\n\n' +
    `DOCUMENTI:\n${clean.slice(0, 12000)}`;

  try {
    const parsed = await callGeminiJson(prompt);
    return {
      focus: String(parsed.focus || fallback.focus).trim(),
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : fallback.alerts,
      exams: Array.isArray(parsed.exams) ? parsed.exams : fallback.exams,
    };
  } catch {
    return fallback;
  }
}

export async function extractClinicalParameters(rawText = '', activeModule = null) {
  const meta = getModuleMeta(activeModule);
  const [internist, specialty] = await Promise.all([
    buildInternistAnamnesis(rawText),
    buildSpecialtyBrief(rawText, activeModule),
  ]);

  const alerts = [
    ...(internist.medications && internist.medications !== 'verificare terapia in atto'
      ? [`Terapie: ${internist.medications}`]
      : []),
    ...(internist.allergies && internist.allergies !== 'non segnalate'
      ? [`Allergie: ${internist.allergies}`]
      : []),
    ...(meta.isUrology ? specialty.alerts : []),
  ];

  return {
    alerts: [...new Set(alerts)],
    medications: internist.medications ? [internist.medications] : [],
    allergies: internist.allergies ? [internist.allergies] : [],
    exams: specialty.exams,
    history: [...new Set([...internist.history, ...specialty.alerts])],
  };
}

export async function summarizeAnamnesisWithAI(rawText = '', activeModule = null) {
  const clean = normalizeText(rawText);
  if (!clean) return '';

  const meta = getModuleMeta(activeModule);
  const [internist, specialty] = await Promise.all([
    buildInternistAnamnesis(clean),
    buildSpecialtyBrief(clean, activeModule),
  ]);

  const lines = [
    `[Internista — Chi abbiamo davanti] Profilo: ${internist.profile} | Terapie: ${internist.medications} | Allergie: ${internist.allergies}`,
  ];
  if (internist.history.length) {
    lines.push(`Precedenti generali: ${internist.history.join('; ')}`);
  }

  lines.push(`[${meta.label} — Cosa vuole da noi] ${specialty.focus}`);
  if (specialty.exams.length) {
    lines.push(`Esami/valori in atti: ${specialty.exams.join('; ')}`);
  }
  if (specialty.alerts.length) {
    lines.push(`Parametri/alert: ${specialty.alerts.join('; ')}`);
  }

  return lines.join('\n');
}
