// src/modules/urologyVisit.js
// Modulo Visita Specialistica Urologica — standard XWAY per RefU.

export const urologyVisitModule = {
  id: 'urology_visit',
  specialty: 'urology',
  label: 'Visita Urologica',
  shortLabel: 'Visita',
  icon: '📖',
  badge: 'Ambulatorio',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica con raccolta anamnestica, visione della documentazione clinico-strumentale portata in visione ed esame obiettivo mirato.',
    reperti:
      'Anamnesi urologica: [motivo della visita, sintomi LUTS ostruttivi/irritativi, eventuali episodi di ematuria o colica renale, pregressi interventi urologici].\n\n' +
      'Terapia in atto: [farmaci urologici/anticoagulanti/antiaggreganti in corso o nessuna].\n\n' +
      'Esame obiettivo: addome trattabile, non dolente alla palpazione superficiale e profonda. Logge renali libere e non dolenti alla manovra di Giordano bilateralmente. Genitali esterni normoconformati, didimi in sede ed indolenti.\n\n' +
      'Esplorazione rettale (ER, se eseguita): [tono sfinterico conservato; prostata di volume ..., consistenza parenchimatosa/fibrosa/aumentata, superficie liscia/irregolare, margini regolari, solco mediano conservato/appiattito, non dolente alla digitopressione].\n\n' +
      'Esami in visione: [PSA con data, esame urine/urinocoltura, ecografia/TC/RM o altra documentazione precedente].',
    conclusioni:
      'Quadro clinico-obiettivo urologico compatibile con [sintesi diagnostica].',
    indicazioni:
      'Si consiglia [terapia / accertamenti di completamento / rivalutazione urologica].',
  },

  requiredParameters: [
    'Motivo della visita / quesito clinico (es. LUTS, PSA elevato, ematuria, calcolosi, controllo post-operatorio)',
    'Sintomatologia riferita (IPSS se disponibile, nicturia, urgenza, dolore, ematuria)',
    'Terapia farmacologica in atto (es. alfa-litici, 5-ARI, anticolinergici, antiaggreganti/anticoagulanti)',
    'Esame obiettivo (addome, Giordano, genitali esterni, esplorazione rettale se eseguita)',
    'Esami ematochimici / strumentali portati in visione (con date e valori chiave, es. PSA)',
    'Piano terapeutico, eventuali esami richiesti e tempistica del follow-up',
  ],

  promptRules: [
    'Non inserire markdown, grassetti o tabelle nel testo finale (plain text pulito pronto per stampa A4).',
    'Mantenere linguaggio medico formale, sintetico e chiaro, senza ridondanze.',
    'Non inventare reperti obiettivi o valori di esami (es. PSA o esplorazione rettale) non presenti nei dati forniti.',
    'Se l’esplorazione rettale non è menzionata o non è eseguita, non inserirla come normale: ometterla o indicarla come non eseguita.',
    'Nelle Indicazioni riportare in modo schematico e leggibile terapia, accertamenti e tempistica del controllo.',
  ],

  indications: {
    luts_ipb: {
      label: 'LUTS / Ipertrofia Prostatica Benigna (IPB)',
      promptRules: [
        'Focalizzare su sintomi ostruttivi/irritativi, residuo post-minzionale, volume prostatico all’ER/ecografia e risposta alla terapia con alfa-litici o 5-ARI.',
      ],
    },
    psa_elevato: {
      label: 'PSA elevato / Sospetto Ca Prostata',
      promptRules: [
        'Riportare sempre valore e data dell’ultimo PSA (ed eventuale trend/PSA density), reperto all’ER e indicazione a RM multiparametrica (PI-RADS) o biopsia prostatica.',
      ],
    },
    calcolosi: {
      label: 'Calcolosi urinaria / Colica renale',
      promptRules: [
        'Specificare lato, sede ed eventuali dimensioni del calcolo, presenza di idronefrosi o segni di infezione, terapia espulsiva o indicazione a trattamento attivo.',
      ],
    },
    controllo_oncologico: {
      label: 'Follow-up oncologico urologico',
      promptRules: [
        'Confrontare con la storia oncologica pregressa (es. TURB, prostatectomia, nefrectomia), esami di controllo in visione e prossima scadenza di follow-up.',
      ],
    },
  },
};

export default urologyVisitModule;
