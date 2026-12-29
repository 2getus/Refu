// src/engine/aiRefine.js
// Motore di rielaborazione formale del referto (SOLO documentazione/editing linguistico).
// NON genera raccomandazioni cliniche, NON stratifica il rischio, NON suggerisce terapie o follow-up.

function stripInternalNoise(text) {
  return String(text || '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatZoneLabel(zoneId) {
  const map = {
    cupola: 'cupola',
    parete_anteriore: 'parete anteriore',
    parete_posteriore: 'parete posteriore',
    parete_laterale_dx: 'parete laterale destra',
    parete_laterale_sx: 'parete laterale sinistra',
    trigono: 'trigono',
    collo: 'collo vescicale',
  };
  return map[zoneId] || String(zoneId || '').replace(/_/g, ' ');
}

/**
 * Fallback locale deterministico: assembla esclusivamente i dati inseriti dal medico,
 * senza aggiungere alcuna indicazione clinica o terapeutica.
 */
export function buildClinicalFallbackReport(payload, activeModule) {
  const parts = [];

  if (payload.urethra) {
    parts.push(`Uretra: ${payload.urethra.trim()}`);
  }
  if (payload.prostaticUrethra) {
    parts.push(`Uretra prostatica: ${payload.prostaticUrethra.trim()}`);
  }
  if (payload.bladderNotes) {
    parts.push(payload.bladderNotes.trim());
  }

  if (Array.isArray(payload.lesions) && payload.lesions.length > 0) {
    const lesionText = payload.lesions
      .map(
        (l, idx) =>
          `#${idx + 1} in ${formatZoneLabel(l.zoneId)}, aspetto ${l.aspect} ${l.consistency}, diametro circa ${l.sizeMm} mm`
      )
      .join('; ');
    parts.push(`Lesioni rilevate: ${lesionText}.`);
  }

  if (Array.isArray(payload.cisAreas) && payload.cisAreas.length > 0) {
    const cisText = payload.cisAreas
      .map(
        (c, idx) =>
          `#${idx + 1} in ${formatZoneLabel(c.zoneId)}, estensione circa ${c.sizeMm} mm${
            c.notes ? ` (${c.notes.trim()})` : ''
          }`
      )
      .join('; ');
    parts.push(`Aree piane/eritematose rilevate in NBI: ${cisText}.`);
  }

  if (payload.orificesNotes) {
    parts.push(`Osti ureterali: ${payload.orificesNotes.trim()}`);
  }

  return {
    descrizione: parts.join('\n').trim(),
    conclusioni: (payload.conclusions || '').trim(),
    indicazioni: (payload.indications || '').trim(), // Mai inventare indicazioni
    missingData: [],
    usedFallback: true,
    fallbackReason: '',
  };
}

/**
 * Rielabora esclusivamente la forma e la chiarezza espositiva dei campi inseriti dal medico.
 */
export async function refineReportWithAI(payload, activeModule) {
  const fallback = buildClinicalFallbackReport(payload, activeModule);
  const moduleName =
    activeModule?.label || activeModule?.title || 'Referto Urologico';

  const hasDoctorIndications = Boolean((payload.indications || '').trim());
  const hasDoctorConclusions = Boolean((payload.conclusions || '').trim());

  const structuredInput = {
    esame: moduleName,
    modalita: payload.mode || 'custom',
    anamnesi_riferita: stripInternalNoise(payload.anamnesis),
    uretra: (payload.urethra || '').trim(),
    uretra_prostatica: (payload.prostaticUrethra || '').trim(),
    descrizione_obiettivita_medico: (payload.bladderNotes || '').trim(),
    lesioni_mappate: (payload.lesions || []).map((l) => ({
      sede: formatZoneLabel(l.zoneId),
      aspetto: `${l.aspect} ${l.consistency}`,
      diametro_mm: l.sizeMm,
    })),
    aree_nbi_mappate: (payload.cisAreas || []).map((c) => ({
      sede: formatZoneLabel(c.zoneId),
      estensione_mm: c.sizeMm,
      note: c.notes || '',
    })),
    osti_ureterali: (payload.orificesNotes || '').trim(),
    conclusioni_medico: (payload.conclusions || '').trim(),
    indicazioni_medico: (payload.indications || '').trim(),
  };

  const prompt =
    `Sei un assistente di redazione medica (medical scribe / editor linguistico) per un urologo italiano.\n` +
    `Il tuo UNICO compito è correggere refusi, eliminare ripetizioni e rendere fluida e standardizzata la forma del referto di "${moduleName}", usando terminologia urologica corretta.\n\n` +
    `VINCOLI REGOLATORI ASSOLUTI (NON SEI UN DISPOSITIVO MEDICO):\n` +
    `1. NON dare MAI indicazioni cliniche, terapeutiche, chirurgiche, farmacologiche o di follow-up (es. MAI proporre re-TURB, BCG, instillazioni, esami, controlli o tempistiche).\n` +
    `2. NON stratificare MAI il rischio del paziente (es. non scrivere "alto rischio secondo linee guida EAU" se non lo ha scritto esplicitamente il medico nei campi conclusivi).\n` +
    `3. CAMPO "indicazioni": ${
      hasDoctorIndications
        ? 'Riformula SOLO ciò che il medico ha scritto in "indicazioni_medico", migliorandone la forma italiana senza aggiungere nessun esame, farmaco o raccomandazione nuova.'
        : 'Il medico NON ha inserito indicazioni: devi restituire OBBLIGATORIAMENTE stringa vuota "" (non scrivere nulla).'
    }\n` +
    `4. CAMPO "conclusioni": ${
      hasDoctorConclusions
        ? 'Riformula in modo sintetico e fedele ciò che il medico ha scritto in "conclusioni_medico", coerente con i reperti inseriti.'
        : 'Sintetizza in 1 sola frase puramente descrittiva l\'esito dell\'esame basandoti SOLO sui reperti inseriti dal medico (senza raccomandazioni né stratificazioni).'
    }\n` +
    `5. CAMPO "descrizione":\n` +
    `   - NON ripetere l'anamnesi in testa (è già stampata nella sezione separata ANAMNESI del PDF).\n` +
    `   - NON inventare reperti obiettivi non dichiarati dal medico (es. non inventare cicatrici, assenza di calcoli, tolleranza o metodiche non menzionate).\n` +
    `   - Risolvi eventuali contraddizioni tra testo di default e appunti patologici dando sempre priorità ai reperti patologici inseriti dal medico.\n` +
    `   - Elimina etichette vuote (es. "Documentazione associata: ."), parentesi quadre e ripetizioni tra uretra/vescica/osti.\n\n` +
    `Rispondi SOLO in JSON valido (senza markdown):\n` +
    `{"descrizione":"...","conclusioni":"...","indicazioni":"..."}\n\n` +
    `DATI INSERITI DAL MEDICO:\n${JSON.stringify(structuredInput, null, 2)}`;

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
          maxOutputTokens: 1000,
        },
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg =
        errData?.message ||
        errData?.error ||
        errData?.details?.error?.message ||
        `HTTP ${res.status}`;
      return { ...fallback, usedFallback: true, fallbackReason: msg };
    }

    const json = await res.json();
    const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!raw) {
      return { ...fallback, usedFallback: true, fallbackReason: 'Risposta vuota da Gemini' };
    }

    const parsed = JSON.parse(
      raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
    );

    return {
      descrizione: stripInternalNoise(parsed?.descrizione) || fallback.descrizione,
      conclusioni: stripInternalNoise(parsed?.conclusioni) || fallback.conclusioni,
      // Guardrail codice lato client: se il medico non ha scritto indicazioni, forza sempre stringa vuota
      indicazioni: hasDoctorIndications
        ? stripInternalNoise(parsed?.indicazioni) || fallback.indicazioni
        : '',
      missingData: [],
      usedFallback: false,
      fallbackReason: '',
    };
  } catch (err) {
    return {
      ...fallback,
      usedFallback: true,
      fallbackReason: err?.message || 'Errore di rete verso /api/gemini',
    };
  }
}
