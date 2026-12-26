// src/modules/cystoscopy.js
// Modulo Cistoscopia — standard XWAY per RefU, allineato alle linee guida EAU NMIBC (update 2026) e MIBC.

export const cystoscopyModule = {
  id: 'cystoscopy',
  specialty: 'urology',
  label: 'Cistoscopia',
  shortLabel: 'Cistoscopia',
  icon: '💡',
  badge: 'Endoscopia • EAU',

  defaultReportTemplate: {
    tecnica:
      'Esame uretrocistoscopico eseguito con strumento flessibile [o rigido], previo consenso informato, asepsi locale e anestesia/lubrificazione uretrale [nell’uomo: eventuale irrigation bag squeeze nel passaggio dell’uretra prossimale], in luce bianca (WLI) [e NBI / PDD se disponibile]. Procedura ben tollerata.',
    reperti:
      'Uretra: pervia, mucosa regolare in tutto il tratto esplorato; assenza di stenosi, false strade o lesioni endoluminali.\n\n' +
      'Collo vescicale e uretra prostatica: [regolari / ostruzione o anomalie mucose da valutare per eventuale campionamento bioptico se indicato].\n\n' +
      'Trigono e meati ureterali: trigono regolare; meati ureterali in sede ortotopica, di aspetto normale ed eiaculazione limpida bilateralmente.\n\n' +
      'Pareti vescicali (mappatura su schema): capacità e distensibilità adeguate; mezzo di distensione limpido. Mucosa regolare, assenza di lesioni papillari, sessili o aree piatte/eritematose sospette.\n\n' +
      'Documentazione associata: [citologia urinaria (Paris System 2nd ed.) / ecografia / Uro-TC / RM pre-TURB se disponibili].',
    conclusioni:
      'Uretrocistoscopia negativa per lesioni uroteliali sospette o neoformazioni vescicali.',
    indicazioni:
      'Si raccomanda [follow-up endoscopico/citologico secondo classe di rischio EAU / eventuale completamento diagnostico o TURB con mappatura e valutazione dell’uretra prostatica].',
  },

  requiredParameters: [
    'Indicazione clinica (es. ematuria, follow-up NMIBC TaT1/CIS, LUTS, staging pre-TURB)',
    'Strumento (flessibile vs rigido), metodica ottica (WLI, NBI, PDD) e tolleranza',
    'Mappatura macroscopica su schema vescicale: sede, numero, dimensioni e morfologia (papillare, sessile, area piatta/CIS)',
    'Stato dell’uretra, del collo vescicale e dell’uretra prostatica (inclusa indicazione a biopsia se collo/CIS/T1 o citologia positiva)',
    'Meati ureterali (ortotopici, aspetto, eventuale eiaculazione ematica o non visibilità)',
    'Correlazione con citologia urinaria (Paris System 2nd ed.) e imaging alto apparato (Uro-TC / RM pre-TURB se indicata)',
    'Iter successivo (TURB, eventuale 2nd TURB 2-6 settimane, instillazioni/BCG o tempistica di follow-up EAU)',
  ],

  promptRules: [
    'Non inserire markdown, grassetti o tabelle nel testo finale (plain text pulito pronto per stampa A4).',
    'Non utilizzare il termine "superficiale" per il carcinoma vescicale; adottare la terminologia NMIBC (Ta, T1, CIS) e i riferimenti di grading/stadiazione EAU (WHO 2004/2022, TNM 2025).',
    'Riportare sempre per ogni reperto vescicale sede, numero, dimensioni e morfologia in coerenza con la mappa vescicale.',
    'Segnalare esplicitamente se l’uretra prostatica richiede campionamento bioptico (es. lesione al collo, sospetto CIS, T1 o citologia positiva con cistoscopia negativa).',
    'Nelle Conclusioni rimuovere sempre le formule di negatività/normalità se sono presenti lesioni papillari, sessili, aree CIS/NBI o anomalie dei meati.',
  ],

  indications: {
    macroematuria: {
      label: 'Ematuria / Sospetta neoplasia (EAU primary assessment)',
      promptRules: [
        'Verificare la presenza di eiaculazione ematica dai meati, descrivere tutte le caratteristiche macroscopiche della lesione e richiamare eventuale Uro-TC o RM locale pre-TURB.',
      ],
    },
    follow_up_nmibc: {
      label: 'Follow-up NMIBC (TaT1 / CIS)',
      promptRules: [
        'Contestualizzare rispetto a precedenti TURB/instillazioni (inclusa eventuale condizione BCG-unresponsive/relapsing), esiti cicatriziali, citologia urinaria e intervallo di sorveglianza EAU.',
      ],
    },
    positive_cytology_negative_cysto: {
      label: 'Citologia positiva / Cistoscopia negativa',
      promptRules: [
        'Richiamare l’esclusione di carcinoma uroteliale dell’alto apparato (Uro-TC), CIS vescicale (biopsie mappate o PDD) e coinvolgimento dell’uretra prostatica.',
      ],
    },
    luts_stenosi: {
      label: 'LUTS / Sospetta stenosi uretrale',
      promptRules: [
        'Dettagliare calibro e sede di eventuale stenosi, grado di ostruzione prostatica/lobo medio, trabecolazione e diverticoli.',
      ],
    },
  },
};
