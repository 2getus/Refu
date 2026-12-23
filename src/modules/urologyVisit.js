// src/modules/urologyVisit.js
// Modulo dedicato alla refertazione della Visita Urologica Generale

export const urologyVisitModule = {
  id: 'urology_visit',
  title: 'Visita Urologica',
  specialty: 'urologia',
  shortLabel: 'Visita Urologica',
  keywords: ['visita urologica', 'urologia', 'prima visita uro', 'controllo urologico'],
  hasBladderMap: false,
  sections: [
    { key: 'physicalExam', label: 'Esame Obiettivo (addome, logge renali, genitali esterni)', type: 'textarea' },
    { key: 'dre', label: 'Esplorazione Rettale (DRE / Prostata)', type: 'input' },
    { key: 'psaAndLabs', label: 'PSA / Esami recenti / Imaging', type: 'textarea' },
  ],
  regularDefaults: {
    physicalExam:
      'Addome piano, trattabile, non dolente né dolorabile. Logge renali libere, segno di Giordano negativo bilateralmente. Genitali esterni normoconformati, didimi ed epididimi in sede, non dolenti.',
    dre: 'Tono sfinteriale normale; prostata di volume nei limiti, superficie liscia, consistenza parenchimatosa elastica, non dolente, assenza di noduli o aree sospette.',
    psaAndLabs: '',
    conclusions: 'Esame obiettivo urologico nella norma.',
    indications: 'Proseguire normale follow-up / rivalutazione con esami ematochimici ed ecografia secondo indicazione clinica.',
  },
  aiPromptHint:
    'Redigi un referto di visita urologica completo e ordinato: anamnesi, esame obiettivo (addome, logge renali, genitali esterni), esplorazione rettale (DRE), esami/imaging visionati, conclusioni diagnostiche e indicazioni terapeutiche/di follow-up.',
};
