// src/templates/urology/calcolosi/visit_colica_renale.js
// Template dedicato: Visita Urologica — Colica Renale Acuta / Urgenza (standard XWAY per RefU).
// Basato su EAU Guidelines on Urolithiasis (2026).

import { registerTemplate } from '../../index';

export const visitColicaRenaleTemplate = {
  id: 'visit_colica_renale',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'calcolosi',
  iconId: 'calcolosi',
  label: 'Visita Urologica — Colica Renale Acuta',
  shortLabel: 'Colica acuta',
  badge: 'EAU Urolithiasis 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica urgente / ambulatoriale per dolore lombare acuto / sospetta colica renale, con raccolta anamnestica, revisione degli esami in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA\n' +
      '[Pregressi episodi litiasici o espulsioni spontanee, interventi endourologici, monorene funzionale/anatomico, insufficienza renale cronica, gravidanza (se applicabile), comorbidità cardiovascolari/gastrointestinali, allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Analgesici/FANS già assunti e risposta al dolore, eventuale terapia espulsiva o antibiotica, anticoagulanti/antiaggreganti e terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Esordio, sede e irradiazione del dolore (fianco/fossa iliaca/genitali), intensità e risposta all’analgesia, febbre o brividi, nausea/vomito, disuria/stranguria, macroematuria, contrazione della diuresi/anuria].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Condizioni generali, stato febbrile/apiretico, parametri vitali se rilevati, addome (trattabilità, segni di peritonismo), manovra di Giordano dx/sx, assenza/presenza di globo vescicale].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Esame urine/dipstick (eritrociti, leucociti, nitriti, pH) e/o urinocoltura; esami ematici d’urgenza: creatinina/eGFR, acido urico, calcio (ionizzato/totale), sodio, potassio, emocromo, PCR (e PT/INR/aPTT se previsto intervento); imaging in visione: ecografia apparato urinario (grado di idronefrosi, sede/dimensioni del calcolo) e/o TC addome senza mdc (NCCT: lato, sede ureterale/renale, diametro in mm, unità Hounsfield se riportate, segni di ostruzione)].',
    conclusioni:
      'Quadro clinico-strumentale compatibile con colica renale [destra/sinistra] da litiasi [ureterale prossimale/media/distale / renale] di [dimensioni mm], [con/senza] dilatazione calico-pielica, in paziente [apiretico con dolore controllato / con dolore refrattario / con segni di ostruzione infetta o sepsi].',
    indicazioni:
      '- Gestione immediata / Analgesia: [FANS di prima scelta salvo controindicazioni CV/renali/GI; oppioidi di seconda scelta se necessario; idratazione equilibrata].\n' +
      '- Terapia espulsiva / Conservativa: [osservazione per calcoli ureterali piccoli non complicati oppure alfa-bloccante off-label (MET) per calcoli ureterali distali >5 mm se dolore controllato e assenza di infezione/danno renale].\n' +
      '- Accertamenti / Trattamento attivo: [TC addome senza mdc (NCCT) di conferma se non eseguita, pannello ematochimico/urine d’urgenza, urinocoltura; decompressione urgente (stent ureterale o nefrostomia percutanea) + antibiotico EV immediato se sepsi/ostruzione infetta o anuria; decompressione o URS se dolore refrattario o ostruzione persistente/monorene].\n' +
      '- Follow-up e red flags: [filtrare le urine per eventuale analisi chimico-fisica del calcolo (IR/XRD); controllo clinico-strumentale ravvicinato]. Accesso immediato in PS in caso di febbre >38°C, brividi, dolore incoercibile, vomito persistente o anuria.',
  },

  requiredParameters: [
    'Lato, esordio, irradiazione e controllo del dolore (inclusa risposta a FANS/analgesici)',
    'Screening red flags d’urgenza: febbre/brividi/sepsi, monorene, ostruzione bilaterale, anuria, insufficienza renale acuta, gravidanza',
    'Terapia domiciliare con attenzione a FANS (rischio CV/renale) e anticoagulanti/antiaggreganti',
    'Esame obiettivo mirato (apiressia/febbre, addome, manovra di Giordano dx/sx)',
    'Pannello ematochimico e urine d’urgenza in visione (creatinina, acido urico, calcio, Na, K, emocromo, PCR, dipstick/pH/urinocoltura; coagulazione se previsto intervento)',
    'Imaging in visione (ecografia e/o TC senza mdc con lato, sede, dimensioni in mm, grado di idronefrosi)',
    'Decisione gestionale chiara (conservativa/MET vs decompressione urgente vs trattamento attivo) e red flags per PS',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Allineamento EAU Urolithiasis 2026 — Imaging in acuto: ecografia come indagine di prima linea senza ritardare l’analgesia o le misure d’urgenza; TC senza mdc (NCCT) come gold standard di conferma del calcolo dopo l’ecografia iniziale; imaging immediato obbligatorio in caso di febbre, monorene o diagnosi incerta; non richiedere Rx diretta reni-vescica (KUB) se è prevista una NCCT. In gravidanza: ecografia prima scelta, RM seconda scelta, TC low-dose solo come ultima risorsa.',
    'Allineamento EAU 2026 — Esami d’urgenza: valorizza dipstick urine (eritrociti, leucociti, nitriti, pH) + microscopia/urinocoltura e pannello ematico completo d’urgenza (creatinina, acido urico, calcio ionizzato/totale, sodio, potassio, emocromo, PCR; assetto coagulativo PT/INR e aPTT se è probabile o programmato un intervento).',
    'Allineamento EAU 2026 — Analgesia: FANS come farmaco di prima scelta (valutando fattori di rischio cardiovascolari ed effetti collaterali); oppioidi (es. tramadolo, idromorfone) o ketamina come seconda scelta; decompressione renale o URS in caso di colica refrattaria all’analgesia.',
    'Emergenza urologica EAU 2026 — Ostruzione infetta / Sepsi / Anuria: evidenzia come urgenza assoluta la decompressione immediata della via escretrice (nefrostomia percutanea o stent ureterale), avvio immediato di terapia antibiotica, raccolta di nuova urinocoltura/antibiogramma dopo la decompressione (con rivalutazione mirata) e rinvio del trattamento definitivo del calcolo a risoluzione completa della sepsi.',
    'Allineamento EAU 2026 — MET e trattamento attivo: osservazione periodica nei calcoli ureterali piccoli senza complicanze; alfa-bloccanti come terapia espulsiva (MET, segnalando indicazione off-label) per calcoli ureterali distali >5 mm; indica rimozione attiva in caso di bassa probabilità di espulsione spontanea, dolore persistente, ostruzione persistente o insufficienza renale/monorene/ostruzione bilaterale. Se la rimozione è necessaria e la terapia antitrombotica non può essere sospesa, la URS flessibile retrograda è l’opzione preferita.',
    'Non inventare mai valori di laboratorio, diametri in mm, unità Hounsfield o gradi di idronefrosi non presenti nei dati forniti; non riclassificare autonomamente imaging esterno.',
  ],
};

registerTemplate(visitColicaRenaleTemplate);

export default visitColicaRenaleTemplate;
