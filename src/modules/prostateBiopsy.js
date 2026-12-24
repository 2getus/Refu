// src/modules/prostateBiopsy.js
// Modulo dedicato alla refertazione della Biopsia Prostatica
// Supporta: tecnica Fusion (RM/Eco) e Standard (eco-guidata) + via Transperineale e Transrettale.

export const prostateBiopsyModule = {
  id: 'prostate_biopsy',
  title: 'Biopsia Prostatica',
  specialty: 'urologia',
  shortLabel: 'Biopsia Prostatica',
  keywords: [
    'biopsia prostatica',
    'biopsia prostata',
    'fusion',
    'biopsia fusion',
    'biopsia transperineale',
    'biopsia transrettale',
    'prostate biopsy',
  ],
  hasBladderMap: false,
  options: {
    techniques: [
      { id: 'fusion', label: 'Fusion (RM / Eco)' },
      { id: 'standard', label: 'Standard (Eco-guidata)' },
    ],
    approaches: [
      { id: 'transperineal', label: 'Transperineale' },
      { id: 'transrectal', label: 'Transrettale' },
    ],
  },
  sections: [
    {
      key: 'technique',
      label: 'Tecnica',
      type: 'select',
      choices: ['Fusion (RM / Eco)', 'Standard (Eco-guidata)'],
    },
    {
      key: 'approach',
      label: 'Via di accesso',
      type: 'select',
      choices: ['Transperineale', 'Transrettale'],
    },
    {
      key: 'anesthesiaAndProphylaxis',
      label: 'Profilassi antibiotica e Anestesia',
      type: 'input',
    },
    {
      key: 'ultrasoundFindings',
      label: 'Valutazione Ecografica (volume prostatico, ecostruttura, capsule, vescichette)',
      type: 'textarea',
    },
    {
      key: 'mriTargetDetails',
      label: 'Target RM (PI-RADS, sede, diametro — per tecnica Fusion)',
      type: 'textarea',
    },
    {
      key: 'coresSummary',
      label: 'Prelievi eseguiti (n° frustoli sistematici + n° frustoli mirati su target)',
      type: 'textarea',
    },
    {
      key: 'complications',
      label: 'Tollerabilità e complicanze immediate',
      type: 'input',
    },
  ],
  regularDefaults: {
    technique: 'Fusion (RM / Eco)',
    approach: 'Transperineale',
    anesthesiaAndProphylaxis:
      'Profilassi antibiotica eseguita secondo protocollo aziendale. Anestesia locale con lidocaina / blocco periprostatico.',
    ultrasoundFindings:
      'Prostata di volume valutato ecograficamente, capsula integra, vescichette seminali simmetriche e nella norma.',
    mriTargetDetails: '',
    coresSummary:
      'Eseguiti prelievi sistematici secondo mapping standard bilateralmente ed eventuali prelievi mirati sui target RM identificati. Frustoli inviati in contenitori separati ed etichettati per esame istologico.',
    complications:
      'Procedura ben tollerata. Nessuna complicanza immediata (assenza di sanguinamento significativo o sintomi vasovagali).',
    conclusions:
      'Biopsia prostatica eseguita senza complicanze immediate. In attesa di esito istologico definitivo.',
    indications:
      'Consigliati idratazione adeguata, riposo relativo nelle 24 ore successive ed evitare sforzi fisici intensi. In caso di febbre >38°C, ritenzione urinaria acuta o macroematuria persistente/con coaguli rivolgersi al Pronto Soccorso. Rivalutazione ambulatoriale al ritiro dell’istologico.',
  },
  aiPromptHint:
    'Redigi un referto completo e rigoroso di biopsia prostatica in italiano. Specifica chiaramente la tecnica (Fusion RM/Eco o Standard eco-guidata) e la via di accesso (Transperineale o Transrettale), la profilassi e anestesia, il volume/reperti ecografici, gli eventuali target RM (PI-RADS/sede/diametro), il numero e la sede dei prelievi mirati e sistematici, l’assenza/presenza di complicanze immediate, le conclusioni e le istruzioni post-procedura.',
};
