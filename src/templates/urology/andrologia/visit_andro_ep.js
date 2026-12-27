// src/templates/urology/andrologia/visit_andro_ep.js
// Template dedicato: Visita Urologica / Andrologica — Eiaculazione Precoce (EP) (standard XWAY per RefU).
// Basato su EAU Guidelines on Sexual and Reproductive Health — Disorders of Ejaculation (2026).

import { registerTemplate } from '../../index';

export const visitAndroEpTemplate = {
  id: 'visit_andro_ep',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'andrologia',
  iconId: 'andrologia',
  label: 'Visita Andrologica — Eiaculazione Precoce',
  shortLabel: 'Eiaculazione precoce',
  badge: 'EAU SRH 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica / andrologica per disturbi dell’eiaculazione (eiaculazione precoce), con raccolta anamnestica medico-sessuale, valutazione clinica delle cause associate ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA\n' +
      '[Comorbidità endocrine/tiroidee, neurologiche o psichiatriche, pregresse infezioni genito-urinarie/prostatiti, pregressa chirurgia pelvica o genitale, fattori psicosociali/ansia da prestazione/dinamiche di coppia, allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia domiciliare (eventuali SSRI, antidepressivi, psicofarmaci, nitrati se si valutano PDE5i); eventuali terapie già provate per EP (dapoxetina, spray anestetico locale, SSRI, PDE5i) con efficacia e tollerabilità].\n\n' +
      'ANAMNESI ANDROLOGICA E SESSUALE\n' +
      '[Classificazione: EP primaria (lifelong, presente fin dai primi rapporti) vs acquisita (secondaria); tempo di latenza eiaculatoria intravaginale autostimato (IELT), grado di controllo eiaculatorio percepito, livello di disagio personale (distress) e difficoltà interpersonali/di coppia; eventuali questionari validati (PRO/PEDT) se compilati; presenza/assenza di disfunzione erettile (DE) concomitante, calo del desiderio o sintomi suggestivi di prostatite/flogosi genito-urinaria].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Genitali esterni: pene, prepuzio e frenulo (esclusione fimosi, frenulo breve o balanopostite), meato uretrale, didimi ed epididimi, esclusione di anomalie anatomiche o segni associati a DE; esplorazione rettale (DRE) SOLO se eseguita e clinicamente indicata (es. sospetta prostatite)].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Nessun esame di laboratorio o neurofisiologico di routine necessario; riportare eventuali esami mirati in visione SOLO se guidati da anamnesi o obiettività (es. TSH/profilo tiroideo, esami microbiologici/urinocoltura per sospetta prostatite, profilo ormonale/metabolico se DE associata)].',
    conclusioni:
      'Quadro andrologico compatibile con eiaculazione precoce [primaria (lifelong) / acquisita] [isolata / associata a disfunzione erettile o flogosi genito-urinaria], con impatto [lieve / moderato / marcato] sulla qualità di vita sessuale e di coppia.',
    indicazioni:
      '- Gestione delle cause sottostanti (prioritaria): [trattare per prima o contestualmente eventuale disfunzione erettile (DE), altra disfunzione sessuale o infezione genito-urinaria/prostatite].\n' +
      '- Counseling e terapia combinata: [educazione sessuologica e decisione condivisa con il paziente (e partner ove appropriato); nell’EP acquisita associare terapia psicologica/comportamentale alla terapia farmacologica].\n' +
      '- Terapia farmacologica: [prima linea nell’EP primaria: dapoxetina al bisogno oppure spray topico lidocaina/prilocaina | seconda linea (off-label, con informativa): SSRI giornaliero oppure clomipramina giornaliera/al bisogno | terza linea (off-label, con cautela): tramadolo al bisogno | PDE5i (da soli o in associazione ad altre terapie) anche in EP senza DE; evitare neurectomia dorsale e massima cautela verso infiltrazioni di acido ialuronico].\n' +
      '- Accertamenti e follow-up: [evitare esami ematochimici o neurofisiologici non mirati; rivalutazione clinica di efficacia, controllo eiaculatorio e tollerabilità a mesi].',
  },

  requiredParameters: [
    'Classificazione clinica basata su anamnesi del paziente (± partner): EP primaria (lifelong) vs acquisita, IELT autostimato, controllo percepito, distress e difficoltà di coppia',
    'Screening obbligatorio di condizioni associate da trattare per prime: disfunzione erettile (DE), altre disfunzioni sessuali o infezioni genito-urinarie/prostatite',
    'Esame obiettivo genitale mirato (esclusione anomalie anatomiche locali come fimosi/frenulo breve o segni di DE; mai inventare DRE se non eseguita)',
    'Appropriatezza diagnostica (nessun esame di laboratorio o neurofisiologico di routine se non guidato da specifici reperti)',
    'Strategia terapeutica a gradini coerente con EAU SRH 2026 (prima linea approvata vs seconda/terza linea off-label, ruolo dei PDE5i e terapia psico-comportamentale)',
    'Follow-up clinico su efficacia, tollerabilità e soddisfazione',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Non inventare mai valori numerici (IELT, score PEDT/IIEF, esami ormonali) né reperti obiettivi (inclusa la DRE) non presenti negli appunti.',
    'Diagnostica EAU SRH 2026: basa la diagnosi e la classificazione di EP (primaria/lifelong vs acquisita) esclusivamente su anamnesi medico-sessuale valutando IELT autostimato, grado di controllo percepito, distress personale e difficoltà interpersonali (integrando eventuali PRO validati). Includi sempre l’esame obiettivo genitale per escludere anomalie anatomiche o patologie associate (in particolare DE). NON richiedere di routine esami di laboratorio né test neurofisiologici: vanno eseguiti solo se mirati da specifici reperti anamnestici o obiettivi.',
    'Priorità terapeutica EAU SRH 2026: se coesistono disfunzione erettile (DE), altre disfunzioni sessuali o infezioni genito-urinarie (es. prostatite), tratta SEMPRE queste condizioni per prime (o contestualmente).',
    'Terapia farmacologica a gradini EAU SRH 2026: prima linea per EP primaria (lifelong) = dapoxetina al bisogno oppure spray topico lidocaina/prilocaina (uniche opzioni approvate on-demand). Seconda linea = trattamento orale off-label con SSRI quotidiano oppure clomipramina quotidiana o al bisogno (esplicitando sempre l’uso off-label). Terza linea = tramadolo al bisogno off-label, da usare con cautela come alternativa agli antidepressivi. I PDE5i possono essere utilizzati (da soli o in combinazione) anche in pazienti con EP senza DE (previa verifica di assenza di nitrati/riociguat).',
    'Approccio combinato e procedure da evitare (EAU SRH 2026): nella gestione dell’EP acquisita associa terapia psicologica/comportamentale alla terapia farmacologica. Usa con cautela le infiltrazioni di acido ialuronico rispetto a modalità più consolidate. NON proporre né eseguire la neurectomia dorsale del pene per insufficienti dati di sicurezza.',
  ],
};

registerTemplate(visitAndroEpTemplate);

export default visitAndroEpTemplate;
