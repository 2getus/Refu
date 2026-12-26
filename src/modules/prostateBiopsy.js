// src/modules/prostateBiopsy.js
// Modulo Biopsia Prostatica (Fusion / Sistematica) — standard XWAY per RefU.

export const prostateBiopsyModule = {
  id: 'prostate_biopsy',
  specialty: 'urology',
  label: 'Biopsia Prostatica',
  shortLabel: 'Biopsia',
  icon: '🎯',
  badge: 'Procedura',

  defaultReportTemplate: {
    tecnica:
      'Biopsia prostatica [transperineale / transrettale] [fusion RM-ecografica / cognitiva / sistematica] eseguita previo consenso informato, profilassi antibiotica secondo protocollo e [anestesia locale con lidocaina / sedazione]. Procedura ben tollerata.',
    reperti:
      'Indicazione e RM multiparametrica in visione: [PSA recente con data, volume prostatico stimato, sede e punteggio PI-RADS delle lesioni target].\n\n' +
      'Prelievi target (fusion): [numero frustoli per lesione, sede/zona, lunghezza indicativa, contenitori dedicati].\n\n' +
      'Prelievi sistematici (mapping): [numero frustoli per lobo destro/sinistro, zone campionate, contenitori dedicati].\n\n' +
      'Tolleranza e controllo immediato: [emostasi regolare, assenza di sanguinamento attivo/ematoma perineale o uretrale rilevante, minzione spontanea o catetere].',
    conclusioni:
      'Procedura bioptica prostatica completata come da programma; materiale inviato per esame istopatologico.',
    indicazioni:
      'Si raccomanda [profilassi/terapia post-procedurale, astensione da sforzi/rapporti nei primi giorni, controllo del referto istologico con urologo, eventuale accesso immediato in PS in caso di febbre, ritenzione urinaria o macroematuria con coaguli].',
  },

  requiredParameters: [
    'Via di accesso (transperineale vs transrettale) e tecnica (fusion RM-ecografica, cognitiva, sistematica)',
    'Anestesia utilizzata, profilassi antibiotica e eventuale gestione di anticoagulanti/antiaggreganti',
    'Parametri pre-procedurali (PSA, volume prostatico, lesioni target con sede e PI-RADS)',
    'Dettaglio dei prelievi (numero frustoli target e sistematici, sedi anatomiche, etichettatura contenitori)',
    'Eventuali complicanze intra-procedurali o difficoltà tecniche (es. accesso non completato, dolore)',
    'Indicazioni post-procedurali, segnali di allarme e tempistica di rivalutazione sull’istologico',
  ],

  promptRules: [
    'Non inserire markdown, grassetti o tabelle nel testo finale (plain text pulito pronto per stampa A4).',
    'Riportare sempre in modo chiaro il conteggio totale dei frustoli e la distinzione tra prelievi target (fusion) e sistematici.',
    'Non inventare punteggi PI-RADS, valori di PSA o esiti istologici assenti nei dati forniti.',
    'Includere sempre nelle Indicazioni la verifica dell’esame istopatologico e i criteri di allarme post-biopsia (febbre, ritenzione urinaria, sanguinamento importante).',
  ],

  indications: {
    fusion_pirads: {
      label: 'Fusion RM-ecografica (target PI-RADS)',
      promptRules: [
        'Specificare chiaramente per ciascuna lesione target sede, dimensioni/punteggio PI-RADS e numero di frustoli dedicati, oltre al mapping sistematico associato.',
      ],
    },
    repeat_biopsy: {
      label: 'Ripetizione biopsia (ASAP / HGPIN / PSA persistente)',
      promptRules: [
        'Richiamare l’esito della precedente biopsia e la motivazione del re-sampling, evidenziando eventuale campionamento mirato delle aree di pregresso riscontro.',
      ],
    },
    active_surveillance: {
      label: 'Sorveglianza attiva (confirmativa / protocollo)',
      promptRules: [
        'Contestualizzare la procedura nel protocollo di sorveglianza attiva, riportando eventuale confronto con RM di controllo e mapping bilaterale.',
      ],
    },
  },
};
