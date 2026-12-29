// src/engine/aiAnamnesis.js
// Sintesi anamnestica puramente documentale (NON dispositivo medico).
// Estrae solo fatti clinici dai documenti in prosa pulita e pronta per copia-incolla.

const MAX_INPUT_CHARS = 14000;

function compressClinicalText(rawText) {
  const lines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const seenShort = new Set();
  const filtered = [];

  for (const line of lines) {
    if (
      /^(pagina\s+\d+|pag\.\s*\d+|documento\s+firmato\s+digitalmente|informativa\s+privacy|ai\s+sensi\s+del\s+d\.?lgs|codice\s+fiscale\s*:\s*$)/i.test(
        line
      )
    ) {
      continue;
    }
    const key = line.toLowerCase();
    if (line.length <= 90) {
      if (seenShort.has(key)) continue;
      seenShort.add(key);
    }
    filtered.push(line);
  }

  const joined = filtered.join('\n');
  if (joined.length <= MAX_INPUT_CHARS) return joined;

  const head = joined.slice(0, Math.floor(MAX_INPUT_CHARS * 0.72));
  const tail = joined.slice(-Math.floor(MAX_INPUT_CHARS * 0.25));
  return `${head}\n\n[...testo intermedio omesso...]\n\n${tail}`;
}

function sanitizeNarrativeAnamnesis(text) {
  return String(text || '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^\s*[-•*]\s+/gm, '')
    .replace(
      /\b(?:Profilo|Precedenti generali|Esami\/valori in atti|Parametri\/alert|Indicazione\s*\/\s*Anamnesi)\s*:\s*/gi,
      ''
    )
    .replace(/\s*\|\s*/g, '; ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
}

/**
 * Estrazione locale puramente fattuale (zero consigli clinici).
 */
export function extractLocalAlerts(rawText) {
  const text = String(rawText || '');
  const facts = [];

  if (/\b(warfarin|coumadin|sintrom|xarelto|rivaroxaban|eliquis|apixaban|pradaxa|dabigatran|lixiana|edoxaban|eparina|clexane|seleparina)\b/i.test(text)) {
    facts.push('Documentata terapia anticoagulante nei file allegati');
  }
  if (/\b(cardioaspirin|aspirinetta|asa\b|plavix|clopidogrel|brilique|ticagrelor|prasugrel|duoplavin|antiaggregant)/i.test(text)) {
    facts.push('Documentata terapia antiaggregante nei file allegati');
  }
  if (/\ballergi[ae]\b(?!\s*(?::|\-)?\s*(?:nessuna|negat|non\s+segnalat|non\s+riferit|non\s+not[ea]|n\/a))/i.test(text)) {
    facts.push('Segnalazione di allergia presente nei documenti');
  }
  if (/\b(catetere\s+vescicale|portatore\s+di\s+cv|\bcv\b\s+a\s+permanenza|epicistostomia|nefrostomia|stent\s+dj)\b/i.test(text)) {
    facts.push('Documentato dispositivo urinario (CV / stent / derivazione)');
  }
  if (/\b(pT[a1-4]\w*|CIS|G[1-3]\b|high\s*grade|alto\s+grado|carcinoma\s+uroteliale|gleason|ISUP|PI-RADS\s*[3-5])\b/i.test(text)) {
    facts.push('Presente referto istologico o di imaging oncologico nei file');
  }

  return facts;
}

function buildLocalCleanSummary(rawText) {
  const compressed = compressClinicalText(rawText);
  const sentences = compressed
    .replace(/\n+/g, '. ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  return sanitizeNarrativeAnamnesis(sentences.slice(0, 5).join(' ') || compressed.slice(0, 500));
}

export async function extractAnamnesisAndAlertsWithAI(rawText, activeModule = null) {
  const compressed = compressClinicalText(rawText);
  const localFacts = extractLocalAlerts(compressed);

  if (!compressed) {
    return { anamnesis: '', alerts: [], usedFallback: false };
  }

  const moduleName =
    activeModule?.label || activeModule?.title || 'Valutazione Urologica';

  const prompt =
    `Sei un assistente di redazione medica. Sintetizza i documenti allegati in un unico paragrafo per la sezione "Anamnesi" di un referto di "${moduleName}".\n\n` +
    `REGOLE OBBLIGATORIE (SOLO TRASCRIZIONE FATTUALE, ZERO CONSIGLI CLINICI):\n` +
    `1. Scrivi 1 solo paragrafo di prosa clinica italiana asciutta e pronta per copia-incolla (3-5 frasi, max 85 parole).\n` +
    `2. Riporta SOLO fatti documentati nei file: età/comorbidità, terapia farmacologica, allergie (se presenti), interventi/istologie/esami pregressi con date essenziali.\n` +
    `3. DIVIETI ASSOLUTI:\n` +
    `   - NON scrivere MAI raccomandazioni, iter successivi, consigli terapeutici, re-TURB, instillazioni, follow-up o stratificazioni di rischio (es. mai "alto rischio secondo EAU").\n` +
    `   - NON elencare dati assenti (es. mai "PSA non specificato", "PI-RADS non presente").\n` +
    `   - NON usare parentesi quadre "[...]", simboli "|", elenchi puntati, intestazioni interne, nomi di ospedali o codici di protocollo.\n\n` +
    `Rispondi SOLO in JSON valido (senza markdown):\n` +
    `{"anamnesis":"..."}\n\n` +
    `DOCUMENTI:\n${compressed}`;

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
          maxOutputTokens: 500,
        },
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) throw new Error('Risposta vuota');

    const parsed = JSON.parse(
      text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
    );

    const cleanAnamnesis = sanitizeNarrativeAnamnesis(parsed?.anamnesis || '');
    if (cleanAnamnesis) {
      return {
        anamnesis: cleanAnamnesis,
        alerts: localFacts,
        usedFallback: false,
      };
    }

    return {
      anamnesis: buildLocalCleanSummary(compressed),
      alerts: localFacts,
      usedFallback: true,
    };
  } catch {
    return {
      anamnesis: buildLocalCleanSummary(compressed),
      alerts: localFacts,
      usedFallback: true,
    };
  }
}

export async function summarizeAnamnesisWithAI(rawText, activeModule = null) {
  const { anamnesis } = await extractAnamnesisAndAlertsWithAI(rawText, activeModule);
  return anamnesis;
}

export async function extractClinicalParameters(rawText) {
  return { alerts: extractLocalAlerts(rawText) };
}
