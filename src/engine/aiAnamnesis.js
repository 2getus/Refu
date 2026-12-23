// src/engine/aiAnamnesis.js
// Anamnesi clinica COMPLETA e multispecialistica con hot spot adattati al modulo attivo.
// Se il modulo è urologico (es. Cistoscopia, Visita Urologica) attiva gli hot spot urologici;
// per qualsiasi altro ambulatorio o visita non urologica usa gli hot spot clinici generali.

function isUrologyModule(activeModule) {
  const hay = `${activeModule?.id || ''} ${activeModule?.title || ''} ${
    activeModule?.specialty || ''
  }`.toLowerCase();
  return /(urolog|cistoscopi|cystoscop|prostata|vescic|rene|renale|androlog)/.test(hay);
}

function localExtractAnamnesis(rawText = '', activeModule = null) {
  const text = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  const isUro = isUrologyModule(activeModule);
  const sections = [];

  // 1. Motivo dell'esame / Sintomi principali (valido per tutti gli ambulatori)
  const symptomRegex = isUro
    ? /(macroematuria|microematuria|ematuria|disuria|pollachiuria|nicturia|urgenza\s+minzionale|stranguria|ritenzione\s+urinaria|rau\b|luts|colica\s+renale|follow[\s-]?up|controllo\s+post)/gi
    : /(dolore|dispnea|febbre|tosse|astenia|vertigin[ei]|cefalea|ematuria|nausea|vomito|diarrea|palpitazion[ei]|edema|perdita\s+di\s+peso|follow[\s-]?up|controllo\s+post)/gi;

  const foundSymptoms = text.match(symptomRegex);
  if (foundSymptoms) {
    sections.push(
      `• Motivo / Sintomi: ${[...new Set(foundSymptoms.map((s) => s.toLowerCase()))].join(', ')}.`
    );
  }

  // 2. Hot Spot Clinici specifici (Urologia vs Generale/Altro ambulatorio)
  const hotspots = [];
  if (isUro) {
    const turbMatches = text.match(
      /(?:TURB|TURBT|TURP|cistoscopi[ae]|ureteroscopi[ae]|prostatectomi[ae]|nefrectomi[ae]|nefroureterectomi[ae])[^.;\n]{0,90}/gi
    );
    if (turbMatches) hotspots.push(...turbMatches.map((m) => m.trim()));

    const histMatches = text.match(
      /(?:pTa|pT1|pT2|pT3|pT4|CIS|G[1-3]|HG|LG|high\s*grade|low\s*grade|carcinoma|neoplasi[ae]\s+vescical[ei]|neoplasi[ae]\s+urotelial[ei]|prostatic[ao])[^.;\n]{0,80}/gi
    );
    if (histMatches) hotspots.push(...histMatches.map((m) => m.trim()));

    const bcgMatches = text.match(
      /(?:BCG|mitomicina|epirubicina|gemcitabina|instillazion[ie])[^.;\n]{0,80}/gi
    );
    if (bcgMatches) hotspots.push(...bcgMatches.map((m) => m.trim()));

    const cytoMatches = text.match(
      /(?:citologi[ae]\s+urinari[ae]|paris)[^.;\n]{0,80}/gi
    );
    if (cytoMatches) hotspots.push(...cytoMatches.map((m) => m.trim()));
  } else {
    const procMatches = text.match(
      /(?:intervent[oi]|biopsi[ae]|resezion[ei]|endoscopi[ae]|ricover[oi]|istologi[ae]|carcinoma|neoplasi[ae]|frattur[ae]|infarto|ictus)[^.;\n]{0,90}/gi
    );
    if (procMatches) hotspots.push(...procMatches.map((m) => m.trim()));
  }

  const uniqueHotspots = [...new Set(hotspots)];
  if (uniqueHotspots.length > 0) {
    sections.push(
      `• Hot spot ${isUro ? 'urologici' : 'clinici rilevanti'}: ${uniqueHotspots.join('; ')}.`
    );
  }

  // 3. Esami / Imaging
  const imgMatches = text.match(
    /(?:eco(?:grafia)?|tc|tac|rm|rmn|uro[\s-]?tc|rx|ecg|urinocoltura|psa|creatinin[ae]|egfr|emoglobina|\bhb\b|pcr)[^.;\n]{0,90}/gi
  );
  if (imgMatches) {
    sections.push(
      `• Esami / Imaging: ${[...new Set(imgMatches.map((m) => m.trim()))].join('; ')}.`
    );
  }

  // 4. Terapie rilevanti e Allergie
  const meds = [];
  if (/(warfarin|coumadin|sintrom|nao|doac|apixaban|eliquis|rivaroxaban|xarelto|edoxaban|lixiana|dabigatran|pradaxa)/i.test(text)) {
    meds.push('terapia anticoagulante');
  }
  if (/(cardioaspirina|aspirina|asa|clopidogrel|plavix|ticagrelor|brilique|antiaggregante)/i.test(text)) {
    meds.push('terapia antiaggregante');
  }
  if (isUro && /(tamsulosina|omnic|alfuzosina|silodosina|dutasteride|finasteride|avodart|proscar)/i.test(text)) {
    meds.push('terapia per IPB/LUTS');
  }
  if (meds.length > 0) {
    sections.push(`• Terapie rilevanti: ${meds.join(', ')}.`);
  }

  const allergyMatch = text.match(/allergi[ae]\s*(?:a|ad|:)?\s*([^.;\n]{3,80})/i);
  if (allergyMatch) {
    sections.push(`• Allergie: ${allergyMatch[1].trim()}.`);
  }

  // 5. Comorbidità e fattori di rischio
  const risk = [];
  if (/ex[\s-]?fumator[ie]/i.test(text)) risk.push('ex-fumatore');
  else if (/fumator[ie]|tabagism/i.test(text)) risk.push('fumatore');
  if (/diabet/i.test(text)) risk.push('diabete');
  if (/ipertension|ipa\b/i.test(text)) risk.push('ipertensione arteriosa');
  if (/irc\b|insufficienza\s+renale/i.test(text)) risk.push('IRC');
  if (/cardiopati|fibrillazione\s+atriale|\bfa\b/i.test(text)) risk.push('cardiopatia / FA');
  if (/bpco|asma/i.test(text)) risk.push('pneumopatia');
  if (risk.length > 0) {
    sections.push(`• Comorbidità / FR: ${risk.join(', ')}.`);
  }

  if (sections.length === 0) {
    return text;
  }

  return `${sections.join('\n')}\n\nNote anamnestiche estese: ${text}`;
}

export async function summarizeAnamnesisWithAI(rawText = '', activeModule = null) {
  const cleanText = String(rawText || '').trim();
  if (!cleanText) return '';

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return localExtractAnamnesis(cleanText, activeModule);
  }

  const isUro = isUrologyModule(activeModule);
  const examLabel = activeModule?.title || 'visita/esame ambulatoriale';

  const specialtyHotspotsPrompt = isUro
    ? '- Hot spot urologici (precedenti interventi/TURB/endoscopie, istologie con stadio/grado/CIS, instillazioni BCG/chemioterapia endovescicale, citologie urinarie, cateterismi, litiasi, stenosi, PSA):'
    : `- Hot spot clinici rilevanti per "${examLabel}" (storia della patologia principale, precedenti interventi/procedure/ricoveri, esiti istologici o referti chiave):`;

  const prompt = `Sei un medico specialista. Leggi il seguente testo clinico grezzo (estratto da PDF/Word/TXT o appunti) e redigi un'ANAMNESI CLINICA COMPLETA, accurata e ben strutturata in italiano per "${examLabel}", SENZA omettere dati clinicamente rilevanti.

Organizzala con questi punti (includi solo le voci effettivamente presenti nel testo, senza inventare nulla):
- Motivo dell'esame / Sintomi:
${specialtyHotspotsPrompt}
- Esami ed Imaging rilevanti (eco, TC/RM, RX, ECG, esami ematici/urinocolture):
- Terapie rilevanti (anticoagulanti, antiaggreganti, terapia domiciliare chiave) e Allergie:
- Comorbidità e fattori di rischio (fumo, diabete, IRC, cardiopatie, pneumopatie, altro):

Stile: completo ma ordinato e leggibile in referto clinico (niente frasi introduttive o commenti meta).

Testo da analizzare:
"""
${cleanText.slice(0, 12000)}
"""`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 700 },
        }),
      }
    );

    if (!res.ok) {
      return localExtractAnamnesis(cleanText, activeModule);
    }

    const json = await res.json();
    const out = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return out || localExtractAnamnesis(cleanText, activeModule);
  } catch {
    return localExtractAnamnesis(cleanText, activeModule);
  }
}
