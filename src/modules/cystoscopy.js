// src/modules/cystoscopy.js
// Modulo dedicato alla refertazione della Cistoscopia flessibile / rigida (con mappa vescicale)

export const cystoscopyModule = {
  id: 'cystoscopy',
  title: 'Cistoscopia',
  specialty: 'urologia',
  shortLabel: 'Cistoscopia',
  keywords: ['cistoscopia', 'cistoscopio', 'endoscopia vescicale', 'uretro-cistoscopia', 'cystoscopy'],
  hasBladderMap: true,
  sections: [
    { key: 'urethra', label: 'Uretra', type: 'input' },
    { key: 'prostaticUrethra', label: 'Uretra prostatica', type: 'input' },
    { key: 'bladderNotes', label: 'Vescica (capacità, distensibilità, mezzo)', type: 'textarea' },
  ],
  regularDefaults: {
    urethra: 'Calibro regolare, mucosa normotrofica, assenza di stenosi o lesioni endoluminali.',
    prostaticUrethra: 'Normoconformata, lobi prostatici regolari, priva di lesioni endoluminali.',
    bladderNotes:
      'Vescica di adeguata capacità e distensibilità; mezzo di distensione limpido. Mucosa normotrofica, priva di neoformazioni papillari, solide o aree sospette in NBI.',
    orificesNotes:
      'Osti ureterali in sede ortotopica, di aspetto regolare, con eiaculato urinoso limpido bilateralmente.',
    conclusions: 'Esame endoscopico negativo per neoformazioni o aree sospette vescicali.',
    indications: 'Controllo urologico secondo programma clinico / eventuale citologia urinaria.',
  },
  aiPromptHint:
    'Redigi un referto endoscopico di cistoscopia rigoroso, oggettivo e conciso. Descrivi uretra, uretra prostatica, capacità/distensibilità vescicale, eventuali lesioni con sede/aspetto/dimensioni e osti ureterali.',
};
