// src/engine/aiAnamnesis.js
// Estrazione anamnesi clinica pulita (pronta per copia-incolla nel referto) + alert separati a schermo.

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

/**
 * Rimuove qualsiasi residuo di formattazione da scheda interna, parentesi quadre, pipe o etichette.
 */
function sanitizeNarrativeAnamnesis(text) {
  return String(text || '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^\s*[-•*]\s+/gm, '')
    .replace(/\b(?:Profilo|Precedenti generali|Esami\/valori in atti|Parametri\/alert|Indicazione\s*\/\s*Anamnesi)\s*:\s*/gi, '')
    .replace(/\s*\|\s*/g, '; ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
}

export function extractLocalAlerts(rawText) {
  const text = String(rawText || '');
  const alerts = [];

  if (/\b(warfarin|coumadin|sintrom|xarelto|rivaroxaban|eliquis|apixaban|pradaxa|dabigatran|lixiana|edoxaban|eparina|clexane|seleparina)\b/i.test(text)) {
    alerts.push('Terapia anticoagulante in atto (verificare sospensione/bridging)');
  }
  if (/\b(cardioaspirin|aspirinetta|asa\b|plavix|clopidogrel|brilique|ticagrelor|prasugrel|duoplavin|antiaggregant)/i.test(text)) {
    alerts.push('Terapia antiaggregante in atto');
  }
  if (/\ballergi[ae]\b(?!\s*(?::|\-)?\s*(?:nessuna|negat|non\s+segnalat|non\s+riferit|non\s+not[ea]|n\/a))/i.test(text)) {
    alerts.push('Possibile allergia segnalata nei documenti — verificare');
  }
  if (/\b(catetere\s+vescicale|portatore\s+di\s+cv|\bcv\b\s+a\s+permanenza|epicistostomia|nefrostomia|stent\s+dj)\b/i.test(text)) {
    alerts.push('Dispositivo urinario a permanenza (CV / stent / derivazione)');
  }
  if (/\b(pT[a1-4]\w*|CIS|G[1-3]\b|high\s*grade|alto\s+grado|carcinoma\s+uroteliale|gleason|ISUP|PI-RADS\s*[3-5])\b/i.test(text)) {
    alerts.push('Precedente oncologico / reperto istologico o RM rilevante');
  }

  return alerts;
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
  const localAlerts = extractLocalAlerts(compressed);

  if (!compressed) {
    return { anamnesis: '', alerts: [], usedFallback: false };
  }

  const moduleName =
    activeModule?.label || activeModule?.title || 'Valutazione Urologica';

  const prompt =
    `Sei un urologo ospedaliero italiano. Scrivi SOLO il paragrafo "Anamnesi ed Indicazione" pronto da copiare e incollare in un referto medico di "${moduleName}".\n\n` +
    `STILE OBBLIGATORIO PER "anamnesis":\n` +
    `- Prosa clinica italiana scorrevole, asciutta e professionale, in 1 solo paragrafo di 3-5 frasi (massimo 75-90 parole).\n` +
    `- Ordine logico: età/comorbidità rilevanti + terapia in atto (in particolare antiaggreganti/anticoagulanti/urologica) e allergie -> storia urologica/chirurgica/istologica essenziale con date (es. "TURV il 02/07/2026 per neoformazione vescicale, istologia pT1 alto grado, muscolare indenne") -> motivo dell'esame/visita attuale.\n` +
    `- DIVIETI ASSOLUTI nel campo "anamnesis":\n` +
    `  * NESSUNA intestazione, NESSUN titolo, NESSUN elenco puntato, NESSUN simbolo "|" o parentesi quadre "[...]".\n` +
    `  * NESSUN nome di ospedale, protocollo istologico, nome del refertante o data di validazione.\n` +
    `  * NESSUN commento interno, alert, consiglio EAU o nota su dati mancanti (es. "Assenza di PSA...", "Necessità di programmare...").\n\n` +
    `STILE PER "alerts" (solo per il medico a schermo, separato dal referto):\n` +
    `- Array di 0-4 stringhe brevissime con eventuali alert clinici o promemoria (es. "NMIBC alto rischio pT1: valutare re-TURV/BCG", "Antiaggregante in atto").\n\n` +
    `Rispondi SOLO in JSON valido (senza markdown):\n` +
    `{"anamnesis":"...","alerts":["..."]}\n\n` +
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
          maxOutputTokens: 650,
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
    const aiAlerts = Array.isArray(parsed?.alerts)
      ? parsed.alerts.map((a) => String(a || '').trim()).filter(Boolean)
      : [];
    const mergedAlerts = Array.from(new Set([...aiAlerts, ...localAlerts])).slice(0, 5);

    if (cleanAnamnesis) {
      return {
        anamnesis: cleanAnamnesis,
        alerts: mergedAlerts,
        usedFallback: false,
      };
    }

    return {
      anamnesis: buildLocalCleanSummary(compressed),
      alerts: localAlerts,
      usedFallback: true,
    };
  } catch {
    return {
      anamnesis: buildLocalCleanSummary(compressed),
      alerts: localAlerts,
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
