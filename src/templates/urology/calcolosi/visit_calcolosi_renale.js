// src/templates/urology/calcolosi/visit_calcolosi_renale.js
// Template dedicato: Visita Urologica — Calcolosi Renale / Follow-up & Metabolico (standard XWAY per RefU).
// Basato su EAU Guidelines on Urolithiasis (2026).

import { registerTemplate } from '../../index';

export const visitCalcolosiRenaleTemplate = {
  id: 'visit_calcolosi_renale',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'calcolosi',
  iconId: 'calcolosi',
  label: 'Visita Urologica — Calcolosi Renale / FU',
  shortLabel: 'Calcolosi renale / FU',
  badge: 'EAU Urolithiasis 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica ambulatoriale per inquadramento elettivo, follow-up e prevenzione metabolica della nefrolitiasi, con revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA\n' +
      '[Storia litiasica (età d’esordio, familiarità, numero episodi, pregresse procedure SWL/URS/RIRS/PCNL con anno), fattori di alto rischio (monorene, IRC, iperparatiroidismo, sindrome metabolica, nefrocalcinosi, rene policistico, patologie intestinali/chirurgia bariatrica/resezioni ileali, anomalie anatomiche), allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA E ABITUDINI\n' +
      '[Terapia preventiva in atto (citrati alcalini, tiazidici, allopurinolo/febuxostat, tiopronina), farmaci litogeni, terapia antitrombotica/anticoagulante, introito idrico giornaliero e abitudini dietetiche].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Sintomatologia attuale (asintomatico vs lombalgia/microematuria/IVU ricorrenti), eventuale recente espulsione di calcoli o frammenti, tollerabilità di eventuali stent ureterali].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Condizioni generali, apiressia, addome trattabile, logge renali e manovra di Giordano dx/sx].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Analisi chimico-fisica del calcolo (spettroscopia IR o diffrazione a raggi X) se disponibile; esami ematochimici base (creatinina/eGFR, calcio ionizzato o totale + albumina, acido urico; eventuale PTH/vitamina D) e urine (pH urinario, dipstick, sedimento, urinocoltura; raccolta urine 24h se paziente ad alto rischio); imaging in visione (ecografia renale, Rx diretta reni-vescica KUB e/o TC addome con/senza mdc: lato, sede caliceale/pielica, dimensioni in mm, densità HU, eventuali frammenti residui <=4 mm o >4 mm, assenza/presenza di idronefrosi)].',
    conclusioni:
      'Quadro di nefrolitiasi [destra/sinistra/bilaterale] [sede e dimensioni mm] [asintomatica / sintomatica / post-trattamento stone-free / con frammenti residui], in paziente a [basso / alto] rischio di recidiva.',
    indicazioni:
      '- Strategia urologica: [sorveglianza attiva periodica / chemolisi orale alcalinizzante se calcoli radiotrasparenti o di acido urico / programmazione trattamento attivo (RIRS, PCNL o SWL in base a dimensioni, sede e assetto antitrombotico) previa urinocoltura negativa e TC pre-operatoria se indicata].\n' +
      '- Prevenzione e inquadramento metabolico: [misure preventive generali (idratazione adeguata, dieta bilanciata) | analisi chimico-fisica del calcolo (IR/XRD) al primo episodio o in caso di recidiva | valutazione metabolica specifica su urine delle 24 ore se alto rischio].\n' +
      '- Follow-up: [controllo con ecografia e/o Rx KUB secondo protocollo EAU (limitando la TC a quadri sintomatici o pre-operatori); rivalutazione urologica a mesi]. Anticipare in caso di colica, febbre o ematuria.',
  },

  requiredParameters: [
    'Storia litiasica e stratificazione del rischio di recidiva (basso vs alto rischio: monorene, IRC, iperparatiroidismo, malattie intestinali/bariatrica, nefrocalcinosi, recidive precoci)',
    'Analisi chimico-fisica del calcolo (spettroscopia infrarossa IR o diffrazione raggi X XRD) se disponibile',
    'Terapia preventiva in atto, farmaci antitrombotici/anticoagulanti e abitudini idrico-dietetiche',
    'Esami ematochimici/urine in visione (creatinina, calcio, acido urico, pH urinario, urinocoltura; urine 24h se alto rischio)',
    'Imaging in visione con data: lato, sede (polo inferiore vs pelvi/altri calici), diametro in mm, densità HU, eventuali frammenti residui (<=4 mm vs >4 mm) e stato delle vie escretrici',
    'Decisione terapeutica (sorveglianza vs chemolisi vs SWL/RIRS/PCNL), prevenzione metabolica e piano di follow-up con risparmio radiologico',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Allineamento EAU Urolithiasis 2026 — Analisi del calcolo e stratificazione del rischio: raccomanda l’analisi del calcolo mediante spettroscopia infrarossa (IR) o diffrazione a raggi X (XRD) in tutti i pazienti al primo episodio e di ripeterla in caso di recidiva nonostante terapia, recidiva precoce dopo clearance completa o recidiva tardiva. Classifica sempre il paziente in basso o alto rischio; riserva lo studio metabolico approfondito (raccolta urine delle 24 ore) ai pazienti ad alto rischio, mantenendo le misure preventive generali per tutti.',
    'Allineamento EAU 2026 — Gestione elettiva e scelta procedurale: per calcoli renali >20 mm la PCNL è prima linea (RIRS/SWL alternative); per calcoli 10-20 mm SWL o endourologia (RIRS/PCNL, considerando anatomia del polo inferiore); per calcoli <10 mm SWL, RIRS o sorveglianza attiva se asintomatici. Per calcoli di struvite/infezione è indicata la rimozione chirurgica quanto più completa possibile. Per calcoli di acido urico/radiotrasparenti valorizza la chemolisi orale con alcalinizzazione urinaria e monitoraggio del pH.',
    'Sicurezza pre-procedurale EAU 2026: richiedi sempre urinocoltura (o microscopia urinaria) prima di qualsiasi trattamento attivo e tratta eventuali IVU prima della procedura; nei pazienti ad alto rischio trombotico con calcoli caliceali asintomatici privilegia la sorveglianza attiva, mentre se la rimozione è necessaria e la terapia antitrombotica non può essere sospesa, la URS flessibile retrograda (RIRS) è la metodica di scelta.',
    'Allineamento EAU 2026 — Frammenti residui e Follow-up: frammenti asintomatici <=4 mm possono essere seguiti o trattati secondo preferenza del paziente; per frammenti >4 mm proponi prioritariamente il ritrattamento. Nel follow-up privilegia ecografia e/o Rx KUB per ridurre l’esposizione a radiazioni, riservando la TC a quadri sintomatici o pianificazione pre-operatoria; i pazienti stone-free a basso rischio possono essere dimessi dal follow-up dopo 2 anni (calcoli radiopachi) o 3 anni (calcoli radiotrasparenti).',
    'Non inventare mai valori numerici (mm, HU, creatinina, calcemia, uricemia, pH, parametri urine 24h) né riclassificare autonomamente imaging radiologico esterno.',
  ],
};

registerTemplate(visitCalcolosiRenaleTemplate);

export default visitCalcolosiRenaleTemplate;
