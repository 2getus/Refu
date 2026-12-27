// src/templates/urology/incontinenza/visit_incontinenza_f.js
// Template dedicato: Visita Urologica — LUTS / Incontinenza Urinaria Femminile (standard XWAY per RefU).
// Basato su EAU Guidelines on Non-Neurogenic Female LUTS (2026).

import { registerTemplate } from '../../index';

export const visitIncontinenzaFTemplate = {
  id: 'visit_incontinenza_f',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'incontinenza',
  iconId: 'incontinenza',
  label: 'Visita Urologica — LUTS / Incontinenza donna',
  shortLabel: 'LUTS / Incontinenza donna',
  badge: 'EAU Female LUTS 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica / uro-funzionale femminile con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E OSTETRICO-GINECOLOGICA\n' +
      '[Età, stato menopausale / sindrome genito-urinaria della menopausa (GSM), parità/parti vaginali o operativi, pregressa chirurgia pelvica o per incontinenza/prolasso (inclusi eventuali sling sintetici/mesh), pregressa radioterapia pelvica, patologie neurologiche, diabete, obesità/BMI, stipsi/disturbi gastrointestinali, disturbi del sonno/OSAS, funzioni cognitive (se paziente anziana), allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia uro-funzionale in atto o pregressa (anticolinergici, beta-3 agonisti, estrogeni vaginali), terapia ormonale sostitutiva orale (HRT), diuretici, carico anticolinergico complessivo, anticoagulanti/antiaggreganti e terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Classificazione dei LUTS (fase di riempimento, svuotamento, post-minzionali) e del tipo di incontinenza: da sforzo (SUI, non complicata vs complicata), da urgenza/OAB (UUI), mista (MUI, indicando il sintomo più fastidioso) o da rigurgito; frequenza diurna, nicturia, numero e tipo di assorbenti/pannoloni al giorno, impatto sulla qualità di vita (questionari validati se compilati), sintomi sessuali/dispareunia, eventuali IVU ricorrenti o ematuria].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Addome (trattabilità, esclusione di globo vescicale); esame uroginecologico SOLO se eseguito: trofismo vulvo-vaginale, presenza/assenza di prolasso degli organi pelvici (POP anteriore/apicale/posteriore), cough stress test, valutazione della contrazione del pavimento pelvico, esclusione di masse periuretrali/diverticolo uretrale].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Esame urine/dipstick (esclusione IVU; non trattare batteriuria asintomatica nell’anziana per migliorare la continenza); diario minzionale di almeno 3 giorni (se in visione); residuo post-minzionale (RPM) ecografico; eventuale uroflussometria, esame urodinamico multicanale (UDS) o video-urodinamica (VUDS), cistoscopia o RM pelvi (se sospetto diverticolo uretrale) in visione; esami ematici se nicturia prevalente (funzione renale, tiroidea, HbA1c, calcemia)].',
    conclusioni:
      'Quadro uro-funzionale femminile compatibile con [incontinenza urinaria da sforzo (SUI non complicata / complicata) / sindrome della vescica iperattiva (OAB con o senza UUI) / incontinenza mista (MUI a prevalenza sforzo o urgenza) / nicturia / disfunzione dello svuotamento (BOO/UAB)], con residuo post-minzionale [mL].',
    indicazioni:
      '- Accertamenti di base / approfondimento: [diario minzionale di 3 giorni (non solo notturno se nicturia), esame urine, valutazione ecografica del RPM; urodinamica pre-operatoria SOLO in caso di SUI complicata, sintomi di riempimento associati, diagnosi incerta, sospetta disfunzione dello svuotamento, POP associato o pregressa chirurgia per SUI; screening disturbi del sonno ed esami ematici se nicturia predominante].\n' +
      '- Gestione conservativa e comportamentale (prima linea): [modifica stile di vita (calo ponderale se sovrappeso/obesità, riduzione caffeina, gestione introito idrico), bladder training (OAB/UUI), riabilitazione intensiva supervisionata del pavimento pelvico (PFMT) per almeno 3 mesi (SUI/MUI/nicturia); stimolazione del nervo tibiale posteriore (PTNS) come opzione in OAB/UUI].\n' +
      '- Terapia medica: [estrogeni vaginali locali in post-menopausa con GSM/atrofia vulvo-vaginale (SUI, OAB, nicturia); in OAB/UUI refrattaria a terapia conservativa: antimuscarinici (preferendo formulazioni a rilascio prolungato, con cautela e valutazione del carico anticolinergico nell’anziana) oppure beta-3 agonisti (mirabegron/vibegron, anche in associazione a solifenacina 5 mg); rivalutazione precoce di efficacia e tollerabilità].\n' +
      '- Opzioni di seconda linea / chirurgiche (previo counseling condiviso): [in OAB refrattaria: tossina botulinica A intradetrusoriale (100 U, informando su rischio di IVU e possibile cateterismo intermittente) o neuromodulazione sacrale; in SUI refrattaria: discussione rischi/benefici tra sling autologo, colposospensione, sling medio-uretrale sintetico (MUS) o agenti bulking (evitando laser vaginale e stimolazione elettromagnetica fuori da studi clinici; nei casi di MUI trattare prima il sintomo più fastidioso informando sulla minore probabilità di guarigione completa con un singolo intervento)].\n' +
      '- Controlli: [rivalutazione clinica con diario minzionale e questionario validato a mesi].',
  },

  requiredParameters: [
    'Classificazione esatta dei LUTS (riempimento, svuotamento, post-minzionali) e del tipo di incontinenza (SUI non complicata vs complicata, OAB/UUI, MUI con sintomo predominante, overflow, nicturia)',
    'Anamnesi ostetrico-ginecologica, stato menopausale/GSM, pregressa chirurgia pelvica/SUI/mesh, radioterapia, POP, obesità, stipsi e funzione cognitiva',
    'Terapia in atto inclusi estrogeni/HRT orale, diuretici e carico anticolinergico complessivo',
    'Esame obiettivo uroginecologico solo se effettivamente eseguito (mai inventare cough stress test o POP se non annotati)',
    'Esami in visione: esame urine, diario minzionale (>=3 giorni), RPM ecografico, eventuale UDS/VUDS o RM',
    'Percorso graduale EAU 2026 (conservativo/PFMT/bladder training -> farmacologico -> II linea/chirurgico) e counseling condiviso',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Non inventare mai valori numerici (RPM, numero di pannoloni, score questionari, parametri UDS) né dare per eseguito l’esame uroginecologico o il cough stress test se non presenti negli appunti.',
    'Diagnostica di base EAU Female LUTS 2026: valorizza questionari validati (sintomi/QoL), diario minzionale di almeno 3 giorni (NON diari solo notturni per la nicturia), esame urine (rivaluta dopo trattamento di eventuale IVU; NON trattare la batteriuria asintomatica nell’anziana per migliorare la continenza) e misura del RPM con ecografia preferita al cateterismo. NON usare di routine biomarcatori urinari o microbioma; NON eseguire imaging di routine delle alte/basse vie nella SUI non complicata.',
    'Urodinamica (UDS) EAU 2026: NON è necessaria di routine prima della chirurgia nella SUI non complicata clinicamente dimostrabile; indicala invece nella SUI complicata (pregressa chirurgia SUI o pelvica estesa, radioterapia, POP anteriore/apicale, sintomi di svuotamento, sospetta disfunzione neurologica, OAB/UUI significativa) o quando può modificare la scelta invasiva. NON usare profilometria uretrale o leak point pressure per graduare la severità della SUI.',
    'OAB / UUI — Gestione EAU 2026: prima linea conservativa (stile di vita, riduzione caffeina, bladder training, PFMT intensivo, PTNS). Seconda linea farmacologica con decisione condivisa: antimuscarinici (preferendo formulazioni a rilascio prolungato; massima cautela nelle anziane valutando carico anticolinergico e rischio cognitivo) o beta-3 agonisti (mirabegron/vibegron, pari efficacia con minore secchezza delle fauci; mirabegron può essere aggiunto a solifenacina 5 mg se risposta insufficiente); raccomanda rivalutazione precoce per alta sospensione nei primi 3 mesi. Terza linea: onabotulinumtoxinA 100 U (counseling su rischio di IVU, aumento RPM e cateterismo intermittente) o neuromodulazione sacrale (follow-up a vita).',
    'SUI e MUI — Gestione EAU 2026: prima linea calo ponderale (se sovrappeso/obesa) e PFMT intensivo supervisionato per almeno 3 mesi. Offri estrogeni vaginali locali in post-menopausa con atrofia vulvo-vaginale/GSM (e rivaluta HRT orale con estrogeni equini coniugati se compare o peggiora SUI). NON offrire laser vaginale né stimolazione elettromagnetica per SUI fuori da studi clinici regolamentati. Per la chirurgia della SUI (colposospensione, sling autologo, MUS sintetico, bulking agents) riporta sempre un counseling approfondito su benefici e rischi; invia la SUI complicata/recidiva a centri esperti. Nella MUI tratta per primo il sintomo più fastidioso e informa che la chirurgia ha tassi di guarigione inferiori rispetto alla SUI isolata.',
    'Nicturia e Disfunzioni specifiche EAU 2026: nella nicturia predominante considera screening per OSAS/disturbi del sonno ed esami ematici (funzione renale, tiroidea, HbA1c, calcio); opzioni mirate includono PFMT, estrogeni vaginali, mirabegron (se OAB), furosemide pomeridiana o desmopressina (se poliuria notturna, con counseling sui rischi) o melatonina a breve termine (<=2 settimane) se disturbo del sonno. In caso di sospetta stenosi uretrale femminile (LUTS refrattari) indica uroflussometria, RPM e VCUG/VUDS; in caso di sospetto diverticolo uretrale indica RM pelvica.',
  ],
};

registerTemplate(visitIncontinenzaFTemplate);

export default visitIncontinenzaFTemplate;
