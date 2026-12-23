// src/engine/moduleRegistry.js
// Registro centrale di tutti i moduli di refertazione di RefU.

import { cystoscopyModule } from '../modules/cystoscopy';
import { urologyVisitModule } from '../modules/urologyVisit';
import { prostateBiopsyModule } from '../modules/prostateBiopsy';

export const REF_U_MODULES = {
  [cystoscopyModule.id]: cystoscopyModule,
  [urologyVisitModule.id]: urologyVisitModule,
  [prostateBiopsyModule.id]: prostateBiopsyModule,
};

export function resolveModuleFromUpoint({
  moduleId = '',
  clinicName = '',
  roomName = '',
} = {}) {
  if (moduleId && REF_U_MODULES[moduleId]) {
    return REF_U_MODULES[moduleId];
  }

  const hay = `${clinicName} ${roomName}`.toLowerCase();

  for (const mod of Object.values(REF_U_MODULES)) {
    const kws = mod.keywords || [];
    if (kws.some((kw) => hay.includes(kw.toLowerCase()))) {
      return mod;
    }
  }

  return cystoscopyModule;
}
