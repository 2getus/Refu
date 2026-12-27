// src/templates/index.js
// Registro centrale dei template clinici e delle logiche di prompt di RefU (architettura XWAY).
// Importa e registra tutti i 15 template dedicati di Urologia (EAU 2026).

import './urology/ipb/visit_ipb';
import './urology/ipb/visit_prostatite_ivu_m';
import './urology/ipb/visit_stenosi_uretrale';

import './urology/calcolosi/visit_colica_renale';
import './urology/calcolosi/visit_calcolosi_renale';
import './urology/calcolosi/visit_litiasi_vescicale';

import './urology/oncologia/visit_onco_prostata';
import './urology/oncologia/visit_onco_vescica';
import './urology/oncologia/visit_onco_rene';
import './urology/oncologia/visit_onco_testicolo';

import './urology/incontinenza/visit_incontinenza_f';
import './urology/incontinenza/visit_cistite_ivu_f';
import './urology/incontinenza/visit_incontinenza_m';

import './urology/andrologia/visit_andro_de';
import './urology/andrologia/visit_andro_ep';

/**
 * Funzione hoisted (immune da Temporal Dead Zone negli import circolari ESM).
 */
function getRegistry() {
  if (typeof globalThis !== 'undefined') {
    if (!globalThis.__REFU_TEMPLATE_REGISTRY__) {
      globalThis.__REFU_TEMPLATE_REGISTRY__ = {};
    }
    return globalThis.__REFU_TEMPLATE_REGISTRY__;
  }
  return {};
}

/**
 * Registra un template nel catalogo di RefU.
 */
export function registerTemplate(templateObj) {
  if (!templateObj || !templateObj.id) return;
  const reg = getRegistry();
  reg[templateObj.id] = templateObj;
}

/**
 * Restituisce un singolo template per ID (es. 'visit_ipb').
 */
export function getTemplateById(templateId) {
  if (!templateId) return null;
  const reg = getRegistry();
  return reg[templateId] || null;
}

/**
 * Restituisce tutti i template registrati (opzionalmente filtrati per specialità).
 */
export function getAllTemplates(specialty = '') {
  const all = Object.values(getRegistry());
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
