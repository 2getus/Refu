// src/engine/aiRefine.js
// Motore AI UNIVERSALE e agnostico per RefU (architettura XWAY).
// Correzioni:
// - Integra SEMPRE l'anamnesi/indicazione importata nel referto finale (sia AI che fallback).
// - Vieta tassativamente segnaposto tra parentesi quadre [...] nel testo finale.
// - In cistoscopia negativa (mode === 'regular') esplicita chiaramente l'assenza di lesioni endovescicali.
// - Riporta fallbackReason in caso di errore di /api/gemini per diagnostica immediata.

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
 * Rimuove eventuali segnaposto [da sostituire] residui dal fallback locale.
 */
function stripTemplatePlaceholders(str) {
  return stripMarkdown(str)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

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

function isCystoscopyContext(effectiveModule, data = {}) {
  const id = String(effectiveModule?.id || data?.templateId || '').toLowerCase();
  return id === 'cystoscopy' || effectiveModule?.interactivePanel === 'bladder_map';
}

/**
 * Fallback locale deterministico e completo:
 * - Integra sempre anamnesi/indicazione.
 * - Compone i campi strutturati senza lasciare segnaposto [...].
 * - In cistoscopia regolare dichiara in modo netto la negatività endoscopica.
 */
export function buildClinicalFallbackReport(
  data = {},
  activeModule = null,
  fallbackReason = ''
) {
  const effectiveModule = resolveEffectiveModule(data, activeModule);
  const tpl = getModuleTemplate(effectiveModule);
  const title = effectiveModule?.label || effectiveModule?.title || 'Referto';
  const isCysto = isCystoscopyContext(effectiveModule, data);

  const parts = [];

  if (data.anamnesis && String(data.anamnesis).trim()) {
    parts.push(`Indicazione / Anamnesi: ${stripMarkdown(data.anamnesis)}`);
  }

  if (isCysto) {
    if (data.urethra && String(data.urethra).trim()) {
      parts.push(`Uretra: ${stripTemplatePlaceholders(data.urethra)}`);
    }
    if (data.prostaticUrethra && String(data.prostaticUrethra).trim()) {
      parts.push(
        `Uretra prostatica: ${stripTemplatePlaceholders(data.prostaticUrethra)}`
      );
    }

    const cleanBladder = stripTemplatePlaceholders(data.bladderNotes || '');
    if (data.mode === 'regular') {
      parts.push(
        cleanBladder ||
          'Vescica di regolare capacità e distensibilità; mucosa uroteliale ovunque rosea e indenne, priva di neoformazioni vegetanti, aree eritematose sospette o formazioni litiasiche endoluminali.'
      );
      parts.push(
        `Osti ureterali: ${
          stripTemplatePlaceholders(data.orificesNotes) ||
          'in sede ortotopica, di aspetto regolare e normoeiaculanti urine limpide bilateralmente.'
        }`
      );

      const cleanConc = stripTemplatePlaceholders(data.conclusions);
      const finalConc =
        cleanConc && cleanConc.toLowerCase() !== 'esame nei limiti della norma.'
          ? cleanConc
          : 'Uretrocistoscopia negativa per neoformazioni endovescicali, aree mucose sospette o litiasi.';

      return {
        descrizione: parts.join('\n\n'),
        conclusioni: finalConc,
        indicazioni:
          stripTemplatePlaceholders(data.indications) ||
          'Controllo clinico-urologico secondo programma di follow-up.',
        missingData: [],
        usedFallback: true,
        fallbackReason,
      };
    }

    // Cistoscopia alterata
    if (cleanBladder) parts.push(`Vescica: ${cleanBladder}`);
    if (Array.isArray(data.lesions) && data.lesions.length > 0) {
      const descLesions = data.lesions
        .map(
          (l, i) =>
            `#${i + 1} sede ${l.zoneId || 'non specificata'}, aspetto ${l.aspect || 'papillare'} ${l.consistency || ''}, diametro ~${l.sizeMm || '?'} mm`
        )
        .join('; ');
      parts.push(`Lesioni rilevate: ${descLesions}.`);
    }
    if (Array.isArray(data.cisAreas) && data.cisAreas.length > 0) {
      const descCis = data.cisAreas
        .map(
          (c, i) =>
            `Area sospetta CIS #${i + 1} in sede ${c.zoneId || 'non specificata'} (~${c.sizeMm || '?'} mm)${c.notes ? `: ${c.notes}` : ''}`
        )
        .join('; ');
      parts.push(`Aree sospette (NBI/CIS): ${descCis}.`);
    }
    if (data.orificesNotes && data.orificesAltered) {
      parts.push(`Osti ureterali: ${stripTemplatePlaceholders(data.orificesNotes)}`);
    } else if (data.orificesNotes) {
      parts.push(`Osti ureterali: ${stripTemplatePlaceholders(data.orificesNotes)}`);
    }

    return {
      descrizione:
        parts.join('\n\n') ||
        `Quadro endoscopico (${title}) da completare con i reperti specifici.`,
      conclusioni:
        stripTemplatePlaceholders(data.conclusions) ||
        'Quadro endoscopico patologico meritevole di completamento diagnostico-terapeutico.',
      indicazioni:
        stripTemplatePlaceholders(data.indications) ||
        'Rivalutazione specialistica e programmazione terapeutica.',
      missingData: [],
      usedFallback: true,
      fallbackReason,
    };
  }

  // Fallback generico per Visite / Biopsia / Altri moduli
  if (data.rawNotes || data.dictation) {
    parts.push(stripTemplatePlaceholders(data.rawNotes || data.dictation));
  }
  const cleanNotes = stripTemplatePlaceholders(
    data.bladderNotes || data.description || ''
  );
  if (cleanNotes) parts.push(cleanNotes);
  if (data.structuredSummary) {
    parts.push(stripTemplatePlaceholders(data.structuredSummary));
  }

  return {
    descrizione:
      parts.join('\n\n') ||
      stripTemplatePlaceholders(tpl.descrizione) ||
      `Quadro clinico (${title}) da completare con i reperti specifici.`,
    conclusioni:
      stripTemplatePlaceholders(data.conclusions) ||
      stripTemplatePlaceholders(tpl.conclusioni) ||
      'Quadro meritevole di correlazione clinica ed eventuale approfondimento.',
    indicazioni:
      stripTemplatePlaceholders(data.indications) ||
      stripTemplatePlaceholders(tpl.indicazioni) ||
      'Rivalutazione specialistica e follow-up.',
    missingData: [],
    usedFallback: true,
    fallbackReason,
  };
}

/**
 * Chiama /api/gemini passando:
 * - dati clinici reali del paziente (anamnesi/indicazione, campi compilati, modalità regolare/alterata)
 * - template di riferimento solo come guida stilistica (MAI lasciare segnaposto [...])
 * - parametri obbligatori e regole EAU 2026
 */
export async function refineReportWithAI(data = {}, activeModule = null) {
  const effectiveModule = resolveEffectiveModule(data, activeModule);
  const title =
    effectiveModule?.label || effectiveModule?.title || 'Referto Specialistico';
  const badge = effectiveModule?.badge ? ` (${effectiveModule.badge})` : '';
  const tpl = getModuleTemplate(effectiveModule);
  const isCysto = isCystoscopyContext(effectiveModule, data);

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

  // Regole trasversali anti-segnaposto e anti-omissione anamnesi
  promptRules.push(
    'DIVIETO ASSOLUTO DI SEGNAPOSTO: NON lasciare MAI parentesi quadre [...], diciture tipo "da compilare", "es.", o campi vuoti nel referto finale. Il testo deve essere definitivo e pronto per firma e stampa.',
    'ANAMNESI / INDICAZIONE OBBLIGATORIA: se nel JSON è presente il campo "anamnesis" non vuoto, sintetizzalo SEMPRE in modo clinico e formale all’inizio della sezione "descrizione" (es. "Indicazione / Anamnesi: ..."). Non ometterlo mai.'
  );

  if (isCysto && data.mode === 'regular') {
    promptRules.push(
      'ESAME CISTOSCOPICO NEGATIVO (mode = "regular"): esplicita in modo netto e inequivocabile l’assenza di neoformazioni papillari/solide, aree mucose sospette per CIS e formazioni litiasiche endovescicali; integra uretra, uretra prostatica (se pertinente/compilata), vescica e osti ureterali; redigi una conclusione chiaramente negativa (es. "Uretrocistoscopia negativa per lesioni endovescicali.").'
    );
  }

  const uniqueRules = [...new Set(promptRules.filter(Boolean))];

  const prompt =
    `Sei uno specialista senior. Redigi un referto definitivo di "${title}${badge}" pronto per la firma, basandoti ESCLUSIVAMENTE sui DATI CLINICI FORNITI.\n\n` +
    `STRUTTURA DI RIFERIMENTO (solo come guida di stile — NON copiare mai parentesi quadre o istruzioni tra [] nel testo finale):\n` +
    `- Descrizione:\n${tpl.descrizione}\n\n` +
    `- Conclusioni:\n${tpl.conclusioni}\n\n` +
    (tpl.indicazioni ? `- Indicazioni:\n${tpl.indicazioni}\n\n` : '') +
    (reqParams.length
      ? `PARAMETRI CLINICI DA VERIFICARE (se manca un dato critico non presente nei dati forniti, NON inventarlo e segnalalo solo nell'array "missingData"):\n- ${reqParams.join('\n- ')}\n\n`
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

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) throw new Error('Risposta vuota da /api/gemini');

    const parsed = JSON.parse(
      text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
    );

    if (parsed?.descrizione) {
      return {
        descrizione: stripTemplatePlaceholders(parsed.descrizione),
        conclusioni: stripTemplatePlaceholders(parsed.conclusioni || ''),
        indicazioni: stripTemplatePlaceholders(parsed.indicazioni || ''),
        missingData: Array.isArray(parsed.missingData)
          ? parsed.missingData.map((x) => String(x || '').trim()).filter(Boolean)
          : [],
        usedFallback: false,
        fallbackReason: '',
      };
    }

    return buildClinicalFallbackReport(
      data,
      effectiveModule,
      'JSON privo del campo descrizione'
    );
  } catch (err) {
    return buildClinicalFallbackReport(
      data,
      effectiveModule,
      err?.message || 'Errore chiamata /api/gemini'
    );
  }
}
