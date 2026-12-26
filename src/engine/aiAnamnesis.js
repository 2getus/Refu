// src/engine/aiAnamnesis.js
// Motore di anamnesi e pre-estrazione parametri UNIVERSALE per RefU (architettura XWAY).
// Non cabla specialità nel motore: legge specialty, label, requiredParameters e promptRules
// dal modulo attivo e lascia al prompt del modulo richiesto la valutazione finale in visita.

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

  return { id, specialty, label, requiredParameters, promptRules };
}

function extractLocalHighlights(rawText = '', activeModule = null) {
  const text = normalizeText(rawText);
  if (!text) {
    return {
      alerts: [],
      medications: [],
      allergies: [],
      exams: [],
      history: [],
    };
  }

  const meta = getModuleMeta(activeModule);
  const isUro =
    meta.specialty.includes('urolog') ||
    /(urolog|cistoscopi|cystoscop|prostata|vescic|rene|renale|androlog)/.test(
      `${meta.id} ${meta.label}`.toLowerCase()
    );

  const alerts = [];
  const medications = [];
  const allergies = [];
  const exams = [];
  const history = [];

  // Date ed esami/valori numerici chiave (es. PSA, creatinina, eGFR, Hb, referti)
  const dateMatches = text.match(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g);
  const labMatches = text.match(
    /(?:psa(?:\s+totale)?|egfr|creatinin[ae]|\bhb\b|emoglobina|urinocoltura|citologi[ae]|pi-?rads|li-?rads|rpm|residuo)[^.;\n]{0,70}/gi
  );
  if (labMatches) {
    exams.push(...labMatches.map((m) => m.trim()));
  }
  if (dateMatches && exams.length === 0) {
    alerts.push(`Date documentali rilevate: ${[...new Set(dateMatches)].join(', ')}`);
  }

  // Farmaci ad alto impatto procedurale/clinico
  if (
    /(warfarin|coumadin|sintrom|nao|doac|apixaban|eliquis|rivaroxaban|xarelto|edoxaban|lixiana|dabigatran|pradaxa)/i.test(
      text
    )
  ) {
    medications.push('Anticoagulanti (verificare gestione peri-procedurale)');
    alerts.push('Terapia anticoagulante in atto');
  }
  if (
    /(cardioaspirina|aspirina|asa\b|clopidogrel|plavix|ticagrelor|brilique|antiaggregant)/i.test(
      text
    )
  ) {
    medications.push('Antiaggreganti');
  }
  if (
    isUro &&
    /(tamsulosina|omnic|alfuzosina|xatral|silodosina|urorec|dutasteride|finasteride)/i.test(
      text
    )
  ) {
    medications.push('Terapia urologica/LUTS in atto');
  }

  // Allergie
  const allergyMatch = text.match(/allergi[ae]\s*(?:a|ad|:)?\s*([^.;\n]{3,80})/i);
  if (allergyMatch) {
    const val = allergyMatch[1].trim();
    allergies.push(val);
    alerts.push(`Allergie note: ${val}`);
  }

  // Precedenti interventi / biopsie / oncologia
  const procMatches = text.match(
    /(?:biopsi[ae]|turb[t]?|turp|prostatectomi[ae]|nefrectomi[ae]|intervent[oi]|resezion[ei]|ricover[oi]|bcg|instillazion[ie]|carcinoma|neoplasi[ae]|pta|pt[1-4]|cis\b)[^.;\n]{0,80}/gi
  );
  if (procMatches) {
    history.push(...procMatches.map((m) => m.trim()));
  }

  // Comorbidità / fattori di rischio
  const risks = [];
  if (/ex[\s-]?fumator[ie]/i.test(text)) risks.push('ex-fumatore');
  else if (/fumator[ie]|tabagism/i.test(text)) risks.push('fumatore');
  if (/diabet/i.test(text)) risks.push('diabete');
  if (/ipertension|ipa\b/i.test(text)) risks.push('ipertensione');
  if (/irc\b|insufficienza\s+renale/i.test(text)) risks.push('IRC');
  if (/fibrillazione\s+atriale|\bfa\b|cardiopati/i.test(text)) {
    risks.push('cardiopatia/FA');
  }
  if (risks.length) {
    alerts.push(`Fattori di rischio/comorbidità: ${risks.join(', ')}`);
  }

  return {
    alerts: [...new Set(alerts)],
    medications: [...new Set(medications)],
    allergies: [...new Set(allergies)],
    exams: [...new Set(exams)],
    history: [...new Set(history)],
  };
}

function localExtractAnamnesis(rawText = '', activeModule = null) {
  const text = normalizeText(rawText);
  if (!text) return '';

  const { alerts, medications, allergies, exams, history } =
    extractLocalHighlights(text, activeModule);
  const lines = [];

  if (alerts.length) {
    lines.push(`• Parametri / Alert da tenere presenti: ${alerts.join('; ')}.`);
  }
  if (history.length) {
    lines.push(`• Storia / Precedenti rilevanti: ${history.join('; ')}.`);
  }
  if (medications.length) {
    lines.push(`• Terapie chiave: ${medications.join('; ')}.`);
  }
  if (allergies.length) {
    lines.push(`• Allergie: ${allergies.join('; ')}.`);
  }
  if (exams.length) {
    lines.push(`• Esami / Valori in atti: ${exams.join('; ')}.`);
  }

  if (!lines.length) return text;
  return `${lines.join('\n')}\n\nEstratto documentale: ${text}`;
}

/**
 * Estrazione strutturata dei parametri/alert pre-visita per qualunque modulo RefU.
 */
export async function extractClinicalParameters(rawText = '', activeModule = null) {
  const cleanText = String(rawText || '').trim();
  const fallback = extractLocalHighlights(cleanText, activeModule);
  if (!cleanText) return fallback;

  const meta = getModuleMeta(activeModule);
  const prompt =
    `Sei un assistente clinico specialistico. Estrai SOLO dai documenti allegati i parametri e gli alert da tenere presenti durante "${meta.label}". ` +
    `Non inventare dati né formulare diagnosi o esami obiettivi non presenti.\n` +
    (meta.requiredParameters.length
      ? `Parametri attesi dal modulo: ${meta.requiredParameters.join(' | ')}\n`
      : '') +
    `Rispondi SOLO in JSON valido: ` +
    `{"alerts":[],"medications":[],"allergies":[],"exams":[],"history":[]}\n\n` +
    `DOCUMENTI:\n${cleanText.slice(0, 12000)}`;

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
      }),
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(
      text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
    );
    return {
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : fallback.alerts,
      medications: Array.isArray(parsed.medications)
        ? parsed.medications
        : fallback.medications,
      allergies: Array.isArray(parsed.allergies)
        ? parsed.allergies
        : fallback.allergies,
      exams: Array.isArray(parsed.exams) ? parsed.exams : fallback.exams,
      history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
    };
  } catch {
    return fallback;
  }
}

/**
 * Sintesi anamnestica universale per qualunque modulo RefU.
 * La valutazione finale del referto resta in carico al prompt del modulo (es. Visita).
 */
export async function summarizeAnamnesisWithAI(rawText = '', activeModule = null) {
  const cleanText = String(rawText || '').trim();
  if (!cleanText) return '';

  const meta = getModuleMeta(activeModule);
  const rulesBlock = meta.promptRules.length
    ? `\nRegole del modulo (rispetta il perimetro, senza refertare l'esame obiettivo): - ${meta.promptRules.join('\n- ')}`
    : '';
  const reqBlock = meta.requiredParameters.length
    ? `\nParametri da evidenziare se presenti nei file: - ${meta.requiredParameters.join('\n- ')}`
    : '';

  const prompt =
    `Estrai dai seguenti documenti clinici precedenti una sintesi anamnestica e un elenco di parametri/alert da tenere presenti per "${meta.label}". ` +
    `NON inventare dati, NON inserire esame obiettivo o conclusioni della visita odierna, niente markdown decorativo o commenti meta.` +
    `${reqBlock}${rulesBlock}\n\n` +
    `DOCUMENTI:\n${cleanText.slice(0, 12000)}`;

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 700 },
      }),
    });

    if (!res.ok) return localExtractAnamnesis(cleanText, activeModule);
    const json = await res.json();
    const out = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return out || localExtractAnamnesis(cleanText, activeModule);
  } catch {
    return localExtractAnamnesis(cleanText, activeModule);
  }
}
