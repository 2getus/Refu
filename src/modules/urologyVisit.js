// src/engine/aiRefine.js
// Motore AI UNIVERSALE e agnostico per RefU (architettura XWAY).
// Non conosce nessuna specialità specifica: legge template, parametri obbligatori,
// regole di prompt e indicazioni cliniche da qualunque modulo registrato in moduleRegistry.js.

function getModuleTemplate(activeModule) {
  const tpl = activeModule?.defaultReportTemplate;
  if (tpl) {
    return {
      descrizione: [tpl.tecnica, tpl.reperti].filter(Boolean).join('\n\n'),
      conclusioni: tpl.conclusioni || '',
      indicazioni: tpl.indicazioni || '',
    };
  }
  const defaults = activeModule?.regularDefaults || {};
  return {
    descrizione:
      defaults.bladderNotes ||
      'Esame eseguito e risultato nei limiti della norma.',
    conclusioni: defaults.conclusions || 'Esame nei limiti della norma.',
    indicazioni:
      defaults.indications || 'Prosecuzione del follow-up programmato.',
  };
}

/**
 * Fallback locale deterministico e agnostico:
 * garantisce sempre un referto formale anche se /api/gemini non è raggiungibile.
 */
export function buildClinicalFallbackReport(data = {}, activeModule = null) {
  const tpl = getModuleTemplate(activeModule);
  const title = activeModule?.label || activeModule?.title || 'Referto';

  if (data.mode === 'regular') {
    return {
      descrizione: data.bladderNotes || tpl.descrizione,
      conclusioni: data.conclusions || tpl.conclusioni,
      indicazioni: data.indications || tpl.indicazioni,
    };
  }

  const parts = [];
  if (data.anamnesis) parts.push(`Indicazione / Anamnesi: ${data.anamnesis}`);
  if (data.urethra) parts.push(`Uretra: ${data.urethra}`);
  if (data.prostaticUrethra) {
    parts.push(`Uretra prostatica: ${data.prostaticUrethra}`);
  }
  if (data.bladderNotes) parts.push(data.bladderNotes);
  if (data.orificesNotes && data.orificesAltered) {
    parts.push(`Osti ureterali: ${data.orificesNotes}`);
  }
  if (data.structuredSummary) {
    parts.push(data.structuredSummary);
  }

  return {
    descrizione:
      parts.join('\n\n') ||
      `Quadro clinico / procedurale (${title}) da completare con i reperti specifici.`,
    conclusioni:
      data.conclusions ||
      'Quadro meritevole di correlazione clinica ed eventuale approfondimento.',
    indicazioni:
      data.indications || 'Rivalutazione specialistica e follow-up.',
  };
}

/**
 * Chiama /api/gemini passando:
 * - template di riferimento (defaultReportTemplate)
 * - parametri obbligatori (requiredParameters)
 * - regole di scrittura (promptRules + eventuali regole dell'indicationKey attiva)
 * - payload clinico completo (testi + eventuali dati da pannelli/mappe interattive)
 */
export async function refineReportWithAI(data = {}, activeModule = null) {
  const title =
    activeModule?.label || activeModule?.title || 'Referto Specialistico';
  const tpl = getModuleTemplate(activeModule);

  const reqParams = Array.isArray(activeModule?.requiredParameters)
    ? activeModule.requiredParameters
    : [];

  const promptRules = Array.isArray(activeModule?.promptRules)
    ? [...activeModule.promptRules]
    : activeModule?.aiRules
    ? [activeModule.aiRules]
    : [
        'Linguaggio medico formale, massima sintesi, zero ridondanze, valore medico-legale impeccabile.',
      ];

  const activeIndicationKey = data?.indicationKey;
  if (
    activeIndicationKey &&
    activeModule?.indications?.[activeIndicationKey]?.promptRules
  ) {
    promptRules.push(
      ...activeModule.indications[activeIndicationKey].promptRules
    );
  }

  const prompt =
    `Sei uno specialista senior. Revisiona e redigi un "${title}" partendo esclusivamente dai dati forniti.\n\n` +
    `TEMPLATE DI RIFERIMENTO:\n` +
    `- Descrizione: ${tpl.descrizione}\n` +
    `- Conclusioni: ${tpl.conclusioni}\n` +
    (reqParams.length
      ? `\nPARAMETRI OBBLIGATORI DA VERIFICARE:\n- ${reqParams.join('\n- ')}\n`
      : '') +
    `\nREGOLE DI SCRITTURA:\n- ${promptRules.join('\n- ')}\n\n` +
    `Rispondi SOLO in JSON valido (senza markdown né backtick) con questa struttura esatta:\n` +
    `{"descrizione":"...","conclusioni":"...","indicazioni":"..."}\n\n` +
    `DATI CLINICI:\n${JSON.stringify(data)}`;

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      }),
    });

    if (!res.ok) throw new Error('Proxy AI non disponibile');
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(
      text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
    );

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
