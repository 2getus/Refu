// src/engine/aiRefine.js
// Motore AI UNIVERSALE e agnostico per RefU (architettura XWAY).
// Aggancia automaticamente i template dedicati da src/templates/index.js
// (defaultReportTemplate, requiredParameters, promptRules, indicazioni cliniche)
// restando 100% compatibile con qualsiasi specialità e modulo (Cistoscopia, Visite, Biopsia, ecc.).

import {
  getTemplateById,
  resolveTemplatePromptRules,
} from '../templates/index';

function stripMarkdown(str) {
  return String(str || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/`/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

/**
 * Risolve il modulo/template effettivo da usare per la revisione AI:
 * - se activeModule è già un template registrato (es. 'visit_ipb'), lo usa direttamente;
 * - se data.templateId / data.subTemplateId punta a un template registrato, lo fonde col modulo padre.
 */
function resolveEffectiveModule(data = {}, activeModule = null) {
  const requestedTplId =
    data?.templateId ||
    data?.subTemplateId ||
    (activeModule?.id && getTemplateById(activeModule.id) ? activeModule.id : null);

  const tpl = requestedTplId ? getTemplateById(requestedTplId) : null;
  if (!tpl) return activeModule;

  const baseRules = Array.isArray(activeModule?.promptRules)
    ? activeModule.promptRules
    : activeModule?.aiRules
    ? [activeModule.aiRules]
    : [];

  return {
    ...(activeModule || {}),
    ...tpl,
    promptRules: resolveTemplatePromptRules(
      tpl.id,
      baseRules,
      data?.indicationKey || ''
    ),
  };
}

function getModuleTemplate(effectiveModule) {
  const tpl = effectiveModule?.defaultReportTemplate;
  if (tpl) {
    return {
      tecnica: tpl.tecnica || '',
      reperti: tpl.reperti || '',
      descrizione: [tpl.tecnica, tpl.reperti].filter(Boolean).join('\n\n'),
      conclusioni: tpl.conclusioni || '',
      indicazioni: tpl.indicazioni || '',
    };
  }
  const defaults = effectiveModule?.regularDefaults || {};
  return {
    tecnica: '',
    reperti: defaults.bladderNotes || '',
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
  const effectiveModule = resolveEffectiveModule(data, activeModule);
  const tpl = getModuleTemplate(effectiveModule);
  const title = effectiveModule?.label || effectiveModule?.title || 'Referto';

  if (data.mode === 'regular') {
    return {
      descrizione: stripMarkdown(data.bladderNotes || data.description || tpl.descrizione),
      conclusioni: stripMarkdown(data.conclusions || tpl.conclusioni),
      indicazioni: stripMarkdown(data.indications || tpl.indicazioni),
      missingData: [],
      usedFallback: true,
    };
  }

  const parts = [];
  if (data.anamnesis) parts.push(`Indicazione / Anamnesi: ${data.anamnesis}`);
  if (data.rawNotes || data.dictation) {
    parts.push(data.rawNotes || data.dictation);
  }
  if (data.urethra) parts.push(`Uretra: ${data.urethra}`);
  if (data.prostaticUrethra) {
    parts.push(`Uretra prostatica: ${data.prostaticUrethra}`);
  }
  if (data.bladderNotes || data.description) {
    parts.push(data.bladderNotes || data.description);
  }
  if (data.orificesNotes && data.orificesAltered) {
    parts.push(`Osti ureterali: ${data.orificesNotes}`);
  }
  if (data.structuredSummary) {
    parts.push(data.structuredSummary);
  }

  return {
    descrizione: stripMarkdown(
      parts.join('\n\n') ||
        tpl.descrizione ||
        `Quadro clinico / procedurale (${title}) da completare con i reperti specifici.`
    ),
    conclusioni: stripMarkdown(
      data.conclusions ||
        tpl.conclusioni ||
        'Quadro meritevole di correlazione clinica ed eventuale approfondimento.'
    ),
    indicazioni: stripMarkdown(
      data.indications ||
        tpl.indicazioni ||
        'Rivalutazione specialistica e follow-up.'
    ),
    missingData: [],
    usedFallback: true,
  };
}

/**
 * Chiama /api/gemini passando:
 * - template di riferimento completo (tecnica, reperti, conclusioni, indicazioni)
 * - parametri obbligatori (requiredParameters)
 * - regole di scrittura deduplicate (modulo padre + template EAU 2026 + eventuale indicationKey)
 * - payload clinico completo (appunti/dettatura + eventuali dati strutturati da pannelli/mappe)
 */
export async function refineReportWithAI(data = {}, activeModule = null) {
  const effectiveModule = resolveEffectiveModule(data, activeModule);
  const title =
    effectiveModule?.label || effectiveModule?.title || 'Referto Specialistico';
  const badge = effectiveModule?.badge ? ` (${effectiveModule.badge})` : '';
  const tpl = getModuleTemplate(effectiveModule);

  const reqParams = Array.isArray(effectiveModule?.requiredParameters)
    ? effectiveModule.requiredParameters
    : [];

  const promptRules = Array.isArray(effectiveModule?.promptRules)
    ? [...effectiveModule.promptRules]
    : effectiveModule?.aiRules
    ? [effectiveModule.aiRules]
    : [
        'Linguaggio medico formale, massima sintesi, zero ridondanze, valore medico-legale impeccabile.',
      ];

  const activeIndicationKey = data?.indicationKey;
  if (
    activeIndicationKey &&
    effectiveModule?.indications?.[activeIndicationKey]?.promptRules
  ) {
    promptRules.push(
      ...effectiveModule.indications[activeIndicationKey].promptRules
    );
  }

  const uniqueRules = [...new Set(promptRules.filter(Boolean))];

  const prompt =
    `Sei uno specialista senior. Revisiona e redigi un "${title}${badge}" partendo ESCLUSIVAMENTE dai dati clinici forniti.\n\n` +
    `TEMPLATE DI RIFERIMENTO (usa questa struttura a sezioni; mantieni pulito il testo e non inventare MAI dati assenti):\n` +
    `- Descrizione (Tecnica + Reperti):\n${tpl.descrizione}\n\n` +
    `- Conclusioni:\n${tpl.conclusioni}\n\n` +
    (tpl.indicazioni ? `- Indicazioni:\n${tpl.indicazioni}\n\n` : '') +
    (reqParams.length
      ? `PARAMETRI OBBLIGATORI DA VERIFICARE (se uno di questi dati critici manca negli appunti, segnalalo in "missingData" senza inventarlo):\n- ${reqParams.join('\n- ')}\n\n`
      : '') +
    `REGOLE DI SCRITTURA OBBLIGATORIE:\n- ${uniqueRules.join('\n- ')}\n\n` +
    `FORMATO DI USCITA: rispondi SOLO in JSON valido (senza markdown, grassetti né backtick) con questa struttura esatta:\n` +
    `{"descrizione":"...","conclusioni":"...","indicazioni":"...","missingData":["eventuale parametro mancante"]}\n\n` +
    `DATI CLINICI FORNITI:\n${JSON.stringify(data)}`;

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
        descrizione: stripMarkdown(parsed.descrizione),
        conclusioni: stripMarkdown(parsed.conclusioni || ''),
        indicazioni: stripMarkdown(parsed.indicazioni || ''),
        missingData: Array.isArray(parsed.missingData)
          ? parsed.missingData.map((x) => String(x || '').trim()).filter(Boolean)
          : [],
        usedFallback: false,
      };
    }

    return buildClinicalFallbackReport(data, effectiveModule);
  } catch {
    return buildClinicalFallbackReport(data, effectiveModule);
  }
}
