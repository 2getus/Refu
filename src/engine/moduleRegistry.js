// src/engine/moduleRegistry.js
// Registro universale dei moduli di refertazione RefU.
// Ogni prestazione o stanza proveniente da Upoint viene mappata automaticamente al modulo dedicato.

export const REF_U_MODULES = {
  cystoscopy: {
    id: 'cystoscopy',
    title: 'Referto di Cistoscopia Flessibile',
    subtitle: 'Urologia • Luce Bianca (WLI) / Narrow Band Imaging (NBI)',
    specialty: 'Urologia',
    hasBladderMap: true,
    matchKeywords: ['cistoscopia', 'cisto', 'endoscopia vescicale', 'uretro-cistoscopia'],
    regularDefaults: {
      urethra: 'Calibro regolare, mucosa rosea e normotrofica, assenza di stenosi o neoformazioni.',
      prostaticUrethra: 'Normoconformata, priva di ostruzioni endoluminali significative o lesioni mucose.',
      bladderNotes:
        'Vescica di adeguata capacità, ben distensibile, esplorata con mezzo di distensione limpido. Mucosa ovunque rosea, liscia e normovascolarizzata; assenza di neoformazioni, vegetazioni papillari o aree eritematose sospette in tutto l\'ambito endovescicale sia a luce bianca (WLI) che in NBI.',
      orificesNotes:
        'Trigono indenne; osti ureterali ortotopici, di morfologia regolare ed eiaculanti urine limpide bilateralmente.',
      conclusions: 'Esame cistoscopico nei limiti della norma in luce bianca e NBI.',
      indications:
        'Nessuna indicazione chirurgica o bioptica. Prosecuzione del follow-up urologico come da programma.',
    },
    aiRules:
      'Linguaggio medico-urologico di alto livello (specialista per specialista), massima sintesi, zero ridondanze, valore medico-legale impeccabile. Descrizione endoscopica densa e strutturata in circa 10 righe.',
  },

  generic_visit: {
    id: 'generic_visit',
    title: 'Referto di Visita Specialistica',
    subtitle: 'Modulo Clinico Generale • RefU',
    specialty: 'Medicina Generale / Specialistica',
    hasBladderMap: false,
    matchKeywords: ['visita', 'controllo', 'urooncologia', 'follow-up', 'consulenza'],
    regularDefaults: {
      urethra: '',
      prostaticUrethra: '',
      bladderNotes: 'Obiettività generale e specialistica nei limiti della norma per età e quadro clinico.',
      orificesNotes: '',
      conclusions: 'Quadro clinico stabile, privo di segni di allarme.',
      indications: 'Prosecuzione del programma di controlli periodici.',
    },
    aiRules:
      'Linguaggio medico formale e sintetico, adatto a referto specialistico ambulatoriale con valore medico-legale. Organizza anamnesi, obiettività, conclusioni e indicazioni in modo netto.',
  },
};

/**
 * Risolve il modulo RefU partendo da un id esplicito (?module=...) o dal nome della prestazione/stanza Upoint.
 */
export function resolveModuleFromUpoint({ moduleId = '', clinicName = '', roomName = '' } = {}) {
  const directKey = String(moduleId || '').trim().toLowerCase();
  if (directKey && REF_U_MODULES[directKey]) {
    return REF_U_MODULES[directKey];
  }

  const haystack = `${clinicName} ${roomName}`.toLowerCase();
  const matched = Object.values(REF_U_MODULES).find((mod) =>
    mod.matchKeywords.some((kw) => haystack.includes(kw))
  );

  return matched || REF_U_MODULES.generic_visit;
}
