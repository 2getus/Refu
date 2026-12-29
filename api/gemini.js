// src/engine/aiAnamnesis.js
// Estrazione anamnesi e alert clinici in 1 sola chiamata AI veloce (zero tag interni, zero troncature).

const MAX_INPUT_CHARS = 14000;

/**
 * Ripulisce e comprime il testo estratto da più PDF/DOCX prima di inviarlo a Gemini:
 * elimina spazi ripetuti, righe vuote multiple e righe boilerplate ripetitive (privacy, intestazioni).
 */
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
    // Salta footer/header amministrativi ovvi
    if (
      /^(pagina\s+\d+|pag\.\s*\d+|documento\s+firmato\s+digitalmente|informativa\s+privacy|ai\s+sensi\s+del\s+d\.?lgs|codice\s+fiscale\s*:\s*$)/i.test(
        line
      )
    ) {
      continue;
    }
    // Evita intestazioni ripetute identiche su ogni pagina del PDF
    const key = line.toLowerCase();
    if (line.length <= 90) {
      if (seenShort.has(key)) continue;
      seenShort.add(key);
    }
    filtered.push(line);
  }

  const joined = filtered.join('\n');
  if (joined.length <= MAX_INPUT_CHARS) return joined;

  // Se supera il limite, conserva inizio e fine (dove spesso stanno conclusioni e terapie)
  const head = joined.slice(0, Math.floor(MAX_INPUT_CHARS * 0.72));
  const tail = joined.slice(-Math.floor(MAX_INPUT_CHARS * 0.25));
  return `${head}\n\n[...testo intermedio omesso per sintesi...]\n\n${tail}`;
}

/**
 * Estrazione locale istantanea di alert critici (usata come fallback o supporto rapido, zero chiamate AI).
 */
export function extractLocalAlerts(rawText) {
  const text = String(rawText || '');
  const alerts = [];

  if (/\b(warfarin|coumadin|sintrom|xarelto|rivaroxaban|eliquis|apixaban|pradaxa|dabigatran|lixiana|edoxaban|eparina|clexane|seleparina)\b/i.test(text)) {
    alerts.push('Terapia anticoagulante in atto (verificare sospensione/bridging)');
  }
  if (/\b(cardioaspirin|aspirinetta|asa\b|plavix|clopidogrel|brilique|ticagrelor|prasugrel|duoplavin|antiaggregant)/i.test(text)) {
    alerts.push('Terapia antiaggregante in atto');
  }
  if (/\ballergi[ae]\b(?!\s*(?::|\-)?\s*(?:nessuna|negat|non\s+segnalat|non\s+riferit|n\/a))/i.test(text)) {
    alerts.push('Possibile allergia segnalata nei documenti — verificare');
  }
  if (/\b(catetere\s+vescicale|portatore\s+di\s+cv|\bcv\b\s+a\s+permanenza|epicistostomia|nefrostomia|stent\s+dj)\b/i.test(text)) {
    alerts.push('Dispositivo urinario a permanenza (CV / stent / derivazione)');
  }
  if (/\b(pT[a1-4]\w*|CIS|G[1-3]\b|high\s*grade|low\s*grade|carcinoma\s+uroteliale|gleason|ISUP|PI-RADS\s*[3-5])\b/i.test(text)) {
    alerts.push('Precedente oncologico / reperto istologico o RM rilevante');
  }

  return alerts;
}

/**
 * Fallback locale pulito se /api/gemini non risponde:
 * nessuna etichetta [Internista — ...], nessuna parola tagliata a metà.
 */
function buildLocalCleanSummary(rawText) {
  const compressed = compressClinicalText(rawText);
  const sentences = compressed
    .replace(/\n+/g, '. ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  const kept = sentences.slice(0, 6).join(' ');
  return kept || compressed.slice(0, 600);
}

/**
 * Funzione principale: in UNA SOLA chiamata AI estrae anamnesi clinica pulita + lista alert.
 */
export async function extractAnamnesisAndAlertsWithAI(rawText, activeModule = null) {
  const compressed = compressClinicalText(rawText);
  const localAlerts = extractLocalAlerts(compressed);

  if (!compressed) {
    return { anamnesis: '', alerts: [], usedFallback: false };
  }

  const moduleName =
    activeModule?.label || activeModule?.title || 'Valutazione Urologica';

  const prompt =
    `Sei un urologo senior. Sintetizza i documenti clinici allegati per il campo "Anamnesi ed Indicazione" di un referto di "${moduleName}".\n\n` +
    `REGOLE RIGOROSE:\n` +
    `1. Scrivi un testo clinico asciutto, telegrafico e pulito (massimo 4-6 righe), pronto per il referto medico.\n` +
    `2. Includi solo dati clinicamente utili: comorbidità rilevanti, terapia anticoagulante/antiaggregante/urologica, allergie se presenti, storia urologica/oncologica (es. istologia e data come "pTaG2 10/2024", PSA, RM/eco pertinenti, portatore di CV) e motivo dell'esame attuale.\n` +
    `3. VIETA ASSOLUTAMENTE intestazioni tecniche, tag tra parentesi quadre (es. "[Internista — ...]"), nomi di file, date di validazione/firma, frasi amministrative o parole troncate.\n` +
    `4. Se ci sono più documenti, fondi le informazioni senza duplicarle e in ordine cronologico.\n` +
    `5. In "alerts" inserisci solo 0-4 avvisi critici brevissimi (es. "Antiaggregante: Cardioaspirin", "pTaG2 10/2024", "Allergia a penicilline").\n\n` +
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
          maxOutputTokens: 700,
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) throw new Error('Risposta vuota');

    const parsed = JSON.parse(
      text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
    );

    const cleanAnamnesis = String(parsed?.anamnesis || '')
      .replace(/\[[^\]]*\]/g, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .trim();

    const aiAlerts = Array.isArray(parsed?.alerts)
      ? parsed.alerts.map((a) => String(a || '').trim()).filter(Boolean)
      : [];

    const mergedAlerts = Array.from(new Set([...aiAlerts, ...localAlerts])).slice(0, 6);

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

// Compatibilità con eventuali altri moduli che importano le funzioni separate
export async function summarizeAnamnesisWithAI(rawText, activeModule = null) {
  const { anamnesis } = await extractAnamnesisAndAlertsWithAI(rawText, activeModule);
  return anamnesis;
}

export async function extractClinicalParameters(rawText) {
  return { alerts: extractLocalAlerts(rawText) };
}
