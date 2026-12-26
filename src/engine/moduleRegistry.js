// src/engine/moduleRegistry.js
// Registro universale dei moduli clinici di RefU (tutte le specialità tranne la radiologia, gestita da XWAY).
// Per aggiungere un nuovo esame o specialità in futuro:
// 1. Crea il file in src/modules/<nome>.js seguendo lo standard XWAY
//    (defaultReportTemplate, requiredParameters, promptRules, indications opzionali).
// 2. Importalo qui e aggiungilo a REF_U_MODULES.

import { cystoscopyModule } from '../modules/cystoscopy';
import { urologyVisitModule } from '../modules/urologyVisit';
import { prostateBiopsyModule } from '../modules/prostateBiopsy';

/**
 * Elenco specialità supportate (pronto per crescere).
 */
export const REF_U_SPECIALTIES = {
  urology: {
    id: 'urology',
    label: 'Urologia',
    icon: '🩺',
  },
  // Esempi pronti per future espansioni:
  // cardiology: { id: 'cardiology', label: 'Cardiologia', icon: '❤️' },
  // gastroenterology: { id: 'gastroenterology', label: 'Gastroenterologia / Endoscopia', icon: '🔬' },
  // gynecology: { id: 'gynecology', label: 'Ginecologia', icon: '♀️' },
  // pneumology: { id: 'pneumology', label: 'Pneumologia', icon: '🫁' },
  // dermatology: { id: 'dermatology', label: 'Dermatologia', icon: '🩹' },
};

/**
 * Registro piatto di tutti i moduli attivi (retrocompatibile con Object.values(REF_U_MODULES)).
 * I metadati di specialità, icona e pannello interattivo guidano l'interfaccia universale.
 */
export const REF_U_MODULES = {
  cystoscopy: {
    ...cystoscopyModule,
    id: 'cystoscopy',
    specialty: cystoscopyModule.specialty || 'urology',
    label: cystoscopyModule.label || cystoscopyModule.title || 'Cistoscopia',
    shortLabel: cystoscopyModule.shortLabel || 'Cistoscopia',
    icon: cystoscopyModule.icon || '💡',
    keywords: ['cisto', 'cysto', 'endoscop', 'vescic'],
    interactivePanel: 'bladder_map',
  },
  urology_visit: {
    ...urologyVisitModule,
    id: 'urology_visit',
    specialty: urologyVisitModule.specialty || 'urology',
    label: urologyVisitModule.label || urologyVisitModule.title || 'Visita Urologica',
    shortLabel: urologyVisitModule.shortLabel || 'Visita',
    icon: urologyVisitModule.icon || '📖',
    keywords: ['visita', 'urolog', 'consulto', 'controllo'],
    interactivePanel: null,
  },
  prostate_biopsy: {
    ...prostateBiopsyModule,
    id: 'prostate_biopsy',
    specialty: prostateBiopsyModule.specialty || 'urology',
    label: prostateBiopsyModule.label || prostateBiopsyModule.title || 'Biopsia Prostatica',
    shortLabel: prostateBiopsyModule.shortLabel || 'Biopsia',
    icon: prostateBiopsyModule.icon || '🎯',
    keywords: ['biops', 'fusion', 'prostat'],
    interactivePanel: 'prostate_biopsy',
  },
};

/**
 * Restituisce tutti i moduli raggruppati per specialità.
 */
export function getModulesBySpecialty(specialtyId) {
  return Object.values(REF_U_MODULES).filter(
    (m) => !specialtyId || m.specialty === specialtyId
  );
}

/**
 * Risolve automaticamente il modulo corretto dai parametri provenienti da Upoint
 * (?module=..., ?clinic=..., ?room=...).
 */
export function resolveModuleFromUpoint({ moduleId = '', clinicName = '', roomName = '' } = {}) {
  const exact = String(moduleId || '').trim().toLowerCase();
  if (exact && REF_U_MODULES[exact]) {
    return REF_U_MODULES[exact];
  }

  const haystack = `${moduleId} ${clinicName} ${roomName}`.toLowerCase();
  for (const mod of Object.values(REF_U_MODULES)) {
    const keys = Array.isArray(mod.keywords) ? mod.keywords : [];
    if (keys.some((k) => haystack.includes(String(k).toLowerCase()))) {
      return mod;
    }
  }

  return REF_U_MODULES.urology_visit || Object.values(REF_U_MODULES)[0];
}
