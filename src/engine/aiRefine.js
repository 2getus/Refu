// src/engine/aiRefine.js
// Motore AI adattivo per RefU: legge le regole di scrittura del modulo attivo
// (es. Cistoscopia, Visita Specialistica, ecc.) e include un fallback clinico locale.

import { getBladderZoneById } from '../components/BladderMapSvg';

function formatSize(mm) {
  const n = Number(mm) || 0;
  return n >= 10 ? `${(n / 10).toFixed(1).replace('.0', '')} cm` : `${n} mm`;
}

/**
 * Fallback locale deterministico: garantisce un referto formale e coerente
 * anche se l'endpoint /api/gemini è offline o non ancora configurato.
 */
export function buildClinicalFallbackReport(data, activeModule) {
  const defaults = activeModule?.regularDefaults || {};
  const isCystoscopy = activeModule?.id === 'cystoscopy';

  if (data.mode === 'regular') {
    const descrizione = isCystoscopy
      ? `Esame condotto con strumento flessibile previa anestesia locale uretrale e profilassi secondo protocollo, in luce bianca (WLI) e Narrow Band Imaging (NBI). ` +
        `Uretra: ${defaults.urethra} ` +
        `Uretra prostatica: ${defaults.prostaticUrethra} ` +
        `${defaults.bladderNotes} ` +
        `${defaults.orificesNotes}`
      : data.bladderNotes || defaults.bladderNotes || 'Esame eseguito e risultato nei limiti della norma.';

    return {
      descrizione,
      conclusioni: data.conclusions || defaults.conclusions || 'Esame nei limiti della norma.',
      indicazioni: data.indications || defaults.indications || 'Prosecuzione del follow-up programmato.',
    };
  }

  if (!isCystoscopy) {
    return {
      descrizione: data.bladderNotes || 'Quadro clinico obiettivo caratterizzato da alterazioni come da note allegate.',
      conclusioni: data.conclusions || 'Quadro meritevole di approfondimento specialistico.',
      indicazioni: data.indications || 'Rivalutazione clinica ed eventuali accertamenti mirati.',
    };
  }

  const lesionText = (data.lesions || [])
    .map((l) => {
      const zone = getBladderZoneById(l.zoneId).label.toLowerCase();
      return `neoformazione ${l.aspect} di aspetto ${l.consistency}, dimensioni di circa ${formatSize(l.sizeMm)}, a livello della ${zone}`;
    })
    .join('; ');

  const cisText = (data.cisAreas || [])
    .map((c) => {
      const zone = getBladderZoneById(c.zoneId).label.toLowerCase();
      return `area eritematosa piatta sospetta in NBI (${formatSize(c.sizeMm)}) in ${zone}${c.notes ? ` (${c.notes})` : ''}`;
    })
    .join('; ');

  const descrizione =
    `Esame condotto con cistoscopio flessibile in luce bianca (WLI) e Narrow Band Imaging (NBI). ` +
    `Uretra: ${data.urethra || 'calibro e mucosa regolari, assenza di stenosi.'} ` +
    `Uretra prostatica: ${data.prostaticUrethra || 'normoconformata, assenza di lesioni mucose.'} ` +
    `Vescica: ${data.bladderNotes || 'capacità e distensibilità adeguate, mezzo di distensione limpido.'} ` +
    (lesionText ? `Si rileva ${lesionText}. ` : '') +
    (cisText ? `In NBI si documenta inoltre ${cisText}. ` : '') +
    `Osti ureterali: ${
      data.orificesAltered
        ? data.orificesNotes || 'alterati come segnalato.'
        : 'ortotopici, eiaculanti urine chiare bilateralmente.'
    }`;

  const autoIndications = [];
  if ((data.lesions || []).length > 0) {
    autoIndications.push(
      'programmazione di resezione endoscopica vescicale (TURB) per tipizzazione istologica e stadiazione'
    );
  }
  if ((data.cisAreas || []).length > 0) {
    autoIndications.push(
      'biopsie mirate vescicali su area sospetta in NBI (esclusione di carcinoma in situ)'
    );
  }

  return {
    descrizione,
    conclusioni:
      data.conclusions ||
      `Quadro endoscopico patologico compatibile con ${
        [
          lesionText && 'neoformazione vescicale',
          cisText && 'area sospetta per CIS in NBI',
        ]
          .filter(Boolean)
          .join(' e ') || 'alterazione uroteliale'
      }.`,
    indicazioni:
      data.indications ||
      (autoIndications.length
        ? `Si indica ${autoIndications.join(' e ')}.`
        : 'Valutazione specialistica e follow-up.'),
  };
}

/**
 * Chiama il proxy /api/gemini passando le regole AI del modulo attivo.
 * In caso di errore di rete o risposta non valida, ripiega sul fallback clinico locale.
 */
export async function refineReportWithAI(data, activeModule) {
  const rules =
    activeModule?.aiRules ||
    'Linguaggio medico formale, massima sintesi, zero ridondanze, valore medico-legale impeccabile.';
  const title = activeModule?.title || 'Referto Specialistico';

  const prompt =
    `Sei uno specialista senior. Redigi un "${title}" partendo esclusivamente dai dati forniti. ` +
    `Regole di scrittura: ${rules} ` +
    `Rispondi SOLO in JSON valido con questa struttura esatta: ` +
    `{"descrizione":"...","conclusioni":"...","indicazioni":"..."}. ` +
    `DATI: ${JSON.stringify(data)}`;

  try {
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
    const parsed = JSON.parse(text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());

    if (parsed?.descrizione) {
      return {
        descrizione: String(parsed.descrizione).trim(),
        conclusioni: String(parsed.conclusioni || '').trim(),
        indicazioni: String(parsed.indicazioni || '').trim(),
      };
    }

    return buildClinicalFallbackReport(data, activeModule);
  } catch {
    return buildClinicalFallbackReport(data, activeModule);
  }
}
