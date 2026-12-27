// src/engine/moduleRegistry.js
// Registro universale dei moduli clinici di RefU (architettura XWAY).

import { cystoscopyModule } from '../modules/cystoscopy';
import { urologyVisitModule } from '../modules/urologyVisit';
import { prostateBiopsyModule } from '../modules/prostateBiopsy';
import {
  getAllTemplates,
  getTemplateById,
  resolveTemplatePromptRules,
} from '../templates/index';

export const REF_U_SPECIALTIES = {
  urology: {
    id: 'urology',
    label: 'Urologia',
    icon: '🩺',
  },
};

function buildVisitSubModules() {
  const map = {};
  for (const tpl of getAllTemplates('urology')) {
    map[tpl.id] = {
      ...tpl,
      id: tpl.id,
      parentModuleId: tpl.parentModuleId || 'urology_visit',
      specialty: tpl.specialty || 'urology',
      macroGroup: tpl.macroGroup,
      iconId: tpl.iconId,
      label: tpl.label,
      shortLabel: tpl.shortLabel,
      icon: '📖',
      badge: tpl.badge || 'Ambulatorio',
      interactivePanel: null,
      promptRules: resolveTemplatePromptRules(
        tpl.id,
        urologyVisitModule.promptRules || []
      ),
    };
  }
  return map;
}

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

  // Tutti i 15 sottomoduli dedicati di Visita Urologica (src/templates/urology/)
  ...buildVisitSubModules(),
};

export function getModulesBySpecialty(specialtyId) {
  return Object.values(REF_U_MODULES).filter(
    (m) => !specialtyId || m.specialty === specialtyId
  );
}

export function getVisitTemplateModule(templateId) {
  return REF_U_MODULES[templateId] || getTemplateById(templateId) || null;
}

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
