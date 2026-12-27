// src/templates/index.js
// Registro centrale dei template clinici e delle logiche di prompt di RefU (architettura XWAY).
// Ogni sotto-patologia vive in un file dedicato dentro src/templates/<specialita>/<macroArea>/.

const REGISTRY = {};

/**
 * Registra un template nel catalogo di RefU.
 */
export function registerTemplate(templateObj) {
  if (!templateObj || !templateObj.id) return;
  REGISTRY[templateObj.id] = templateObj;
}

/**
 * Restituisce un singolo template per ID (es. 'visit_ipb').
 */
export function getTemplateById(templateId) {
  if (!templateId) return null;
  return REGISTRY[templateId] || null;
}

/**
 * Restituisce tutti i template registrati (opzionalmente filtrati per specialità).
 */
export function getAllTemplates(specialty = '') {
  const all = Object.values(REGISTRY);
  if (!specialty) return all;
  const key = String(specialty).toLowerCase();
  return all.filter((tpl) => String(tpl.specialty || '').toLowerCase() === key);
}

/**
 * Restituisce i template appartenenti a una specifica macro-area
 * (es. 'ipb', 'calcolosi', 'oncologia', 'incontinenza', 'andrologia').
 */
export function getTemplatesByMacroGroup(macroGroup, specialty = 'urology') {
  const macroKey = String(macroGroup || '').toLowerCase();
  return getAllTemplates(specialty).filter(
    (tpl) => String(tpl.macroGroup || '').toLowerCase() === macroKey
  );
}

/**
 * Compone le promptRules finali unendo eventuali regole base del modulo padre
 * con le regole specifiche del template selezionato (e dell'eventuale sotto-indicazione).
 */
export function resolveTemplatePromptRules(templateId, baseRules = [], subKey = '') {
  const tpl = getTemplateById(templateId);
  const merged = Array.isArray(baseRules) ? [...baseRules] : [];

  if (!tpl) return merged;

  if (Array.isArray(tpl.promptRules)) {
    merged.push(...tpl.promptRules);
  }

  if (
    subKey &&
    tpl.subIndications &&
    tpl.subIndications[subKey] &&
    Array.isArray(tpl.subIndications[subKey].promptRules)
  ) {
    merged.push(...tpl.subIndications[subKey].promptRules);
  }

  return [...new Set(merged)];
}

/**
 * Restituisce il template di testo (tecnica, reperti, conclusioni, indicazioni)
 * formattato per popolare l'editor di RefU.
 */
export function getTemplateEditorDefaults(templateId) {
  const tpl = getTemplateById(templateId);
  const drt = tpl?.defaultReportTemplate || {};
  return {
    description: [drt.tecnica, drt.reperti].filter(Boolean).join('\n\n'),
    conclusions: drt.conclusioni || '',
    indications: drt.indicazioni || '',
  };
}

export const REF_U_TEMPLATES_INDEX = {
  registerTemplate,
  getTemplateById,
  getAllTemplates,
  getTemplatesByMacroGroup,
  resolveTemplatePromptRules,
  getTemplateEditorDefaults,
};

export default REF_U_TEMPLATES_INDEX;
