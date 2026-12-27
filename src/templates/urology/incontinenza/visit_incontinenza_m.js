// src/templates/urology/incontinenza/visit_incontinenza_m.js
// Template dedicato: Visita Urologica — Incontinenza Urinaria Maschile (standard XWAY per RefU).
// Basato su EAU Guidelines on Non-Neurogenic Male LUTS — Male Urinary Incontinence (2026).

import { registerTemplate } from '../../index';

export const visitIncontinenzaMTemplate = {
  id: 'visit_incontinenza_m',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'incontinenza',
  iconId: 'incontinenza',
  label: 'Visita Urologica — Incontinenza uomo',
  shortLabel: 'Incontinenza uomo',
  badge: 'EAU Male LUTS 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica / uro-funzionale maschile per incontinenza urinaria, con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E CHIRURGICA\n' +
      '[Pregressa prostatectomia radicale (data, tecnica, stato oncologico/PSA), pregressa chirurgia transuretrale (TURP/HoLEP/uretroplastica), pregressa radioterapia pelvica, patologie neurologiche, diabete, sindrome metabolica, disturbi anorettali/gastrointestinali, pregressi interventi anti-incontinenza, allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia urologica in atto o pregressa (antimuscarinici, beta-3 agonisti, alfa-litici, duloxetina), diuretici, farmaci che influenzano la continenza e terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Classificazione clinica delle perdite: incontinenza da sforzo (SUI), da urgenza/OAB (UUI), mista (MUI) o da rigurgito (overflow UI) / enuresi notturna; epoca di insorgenza e decorso (es. mesi da prostatectomia radicale), gravità (numero e peso di pannoloni/assorbenti nelle 24 ore, uso di guaine o clamp penieni), sintomi di svuotamento associati, funzione sessuale, eventuali red flags (ematuria, dolore, IVU ricorrenti)].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Addome (trattabilità, esclusione di globo vescicale), genitali esterni, eventuale cough stress test se eseguito; esplorazione rettale (DRE) SOLO se eseguita].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Esame urine/dipstick (esclusione IVU/ematuria); residuo post-minzionale (RPM) ecografico; uroflussometria (Qmax, curva, volume vuotato); diario minzionale (>=3 giorni), pad-test (24h o 1h) e questionari validati (sintomi/QoL) se in visione; eventuale uretrocistoscopia (esclusione stenosi anastomotica/uretrale o lesioni vescicali), esame urodinamico (UDS) o imaging in visione].',
    conclusioni:
      'Quadro uro-funzionale maschile compatibile con incontinenza urinaria [da sforzo (SUI post-prostatectomia / post-chirurgica) / da urgenza (UUI/OAB) / mista (MUI) / da rigurgito (overflow UI)] di grado [lieve / moderato / severo], con residuo post-minzionale [mL].',
    indicazioni:
      '- Accertamenti di completamento: [esame urine, uroflussometria con RPM, diario minzionale di 3 giorni e pad-test per quantificare la gravità; valutazione specialistica con uretrocistoscopia, urodinamica (UDS) e/o imaging su base individuale (obbligatoria prima di chirurgia invasiva o in presenza di ematuria, dolore, IVU ricorrenti, pregressa radioterapia pelvica o sospetta disfunzione dello svuotamento)].\n' +
      '- Gestione conservativa e comportamentale (prima linea): [revisione comorbidità e farmaci concomitanti, modifiche dello stile di vita, bladder training (complementare in UUI/MUI), riabilitazione del pavimento pelvico (PFMT, sola o con biofeedback/elettrostimolazione, in particolare dopo prostatectomia radicale per accelerare il recupero); discussione condivisa di presidi di contenimento (pads, guaine, clamp penieni) come opzione palliativa].\n' +
      '- Terapia medica: [in UUI/OAB refrattaria a terapia conservativa: antimuscarinici (NON prescrivere se RPM >150 mL) o beta-3 agonisti; in SUI: eventuale duloxetina con informativa esplicita su uso off-label in Europa e possibili effetti collaterali].\n' +
      '- Opzioni di seconda linea / chirurgiche (previo counseling condiviso): [in UUI refrattaria: PTNS, tossina botulinica A intradetrusoriale 100 U (informando su durata limitata, rischio IVU e possibile necessità prolungata di cateterismo intermittente) o neuromodulazione sacrale; in SUI post-prostatectomia persistente: sling transotturatorio non regolabile (SUI lieve-moderata; efficacia ridotta in caso di SUI severa, pregressa radioterapia pelvica o chirurgia transuretrale) oppure sfintere urinario artificiale (AUS) in SUI moderata-severa presso centro esperto (counseling su rischi di complicanze, malfunzionamento meccanico ed espianto); evitare ProACT nei pazienti sottoposti a radioterapia pelvica].\n' +
      '- Follow-up: [rivalutazione clinica con diario minzionale e pad-test a mesi].',
  },

  requiredParameters: [
    'Classificazione esatta dell’incontinenza maschile (SUI, UUI/OAB, MUI, overflow UI / rigurgito, enuresi notturna) e tempo trascorso da eventuale prostatectomia/chirurgia',
    'Fattori anamnestici critici: pregressa prostatectomia radicale, chirurgia transuretrale, radioterapia pelvica, patologie neurologiche, funzione sessuale e farmaci concomitanti',
    'Quantificazione della gravità (numero/peso di pannoloni/die, pad-test, diario minzionale, questionari validati) e screening red flags (ematuria, dolore, IVU ricorrenti, globo vescicale)',
    'Esame obiettivo mirato effettivamente eseguito (esclusione globo vescicale; mai inventare DRE o cough stress test se non annotati)',
    'Esami in visione con date: esame urine, RPM, uroflussometria, eventuale uretrocistoscopia o esame urodinamico (UDS)',
    'Percorso gestionale EAU 2026 (conservativo/PFMT -> medico -> chirurgico/dispositivi in centro esperto) con counseling esplicito sui rischi',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Non inventare mai valori numerici (RPM, Qmax, numero/peso pad, parametri UDS) né dare per eseguita la DRE o il cough stress test se non annotati.',
    'Valutazione iniziale EAU Male LUTS 2026: raccogli anamnesi medico-chirurgica completa (inclusa funzione sessuale), esame obiettivo mirato, esame urine, uroflussometria e residuo post-minzionale (RPM). In presenza di ematuria, dolore, IVU ricorrenti, pregressa radioterapia pelvica, DRE anomala o sospetta disfunzione dello svuotamento indica approfondimento specialistico (cistoscopia, urodinamica, imaging). Quantifica la gravità con questionari validati, diario minzionale e pad-test.',
    'Gestione conservativa EAU 2026: rivedi comorbidità e farmaci associati a UI; discuti modifiche dello stile di vita (informando che le evidenze dirette sono limitate) e opzioni palliative di contenimento (pads, guaine peniene, clamp) con decisione condivisa; offri bladder training come trattamento complementare e PFMT (solo o con biofeedback/elettrostimolazione) nei pazienti sottoposti a prostatectomia radicale per accelerare il recupero della continenza.',
    'Terapia farmacologica EAU 2026: per UUI refrattaria a terapia conservativa offri antimuscarinici o beta-3 agonisti (rispettando la regola di sicurezza di NON prescrivere antimuscarinici se RPM >150 mL). Per SUI puoi considerare duloxetina, ma devi SEMPRE riportare l’informativa esplicita al paziente sui possibili effetti avversi e sul fatto che l’indicazione è off-label in Europa.',
    'Terapia chirurgica UUI refrattaria EAU 2026: offri iniezioni intradetrusoriali di onabotulinumtoxinA (100 U) avvertendo sempre il paziente della durata limitata della risposta, del rischio di IVU e della possibile necessità prolungata di cateterismo intermittente (verificando disponibilità e capacità ad eseguirlo), oppure neuromodulazione sacrale.',
    'Terapia chirurgica SUI maschile EAU 2026: sling transotturatorio non regolabile per SUI post-prostatectomia lieve-moderata (informando sempre che SUI severa, pregressa radioterapia pelvica o chirurgia transuretrale peggiorano i risultati); sfintere urinario artificiale (AUS) per SUI moderata-severa, eseguito solo in centri esperti (avvertendo sempre su alto rischio di complicanze, guasto meccanico e necessità di espianto). NON proporre dispositivi di compressione non circonferenziali (ProACT) in pazienti sottoposti a radioterapia pelvica; considera agenti bulking solo in pazienti non idonei a procedure più invasive e senza storia di prostatectomia radicale.',
    'In caso di incontinenza da rigurgito (overflow UI) o detrusore ipocontrattile (DU) con RPM elevato: indirizza verso gestione della causa ostruttiva (BPO) o cateterismo intermittente (preferendo catetere sovrapubico a quello uretrale se catetere a dimora indispensabile).',
  ],
};

registerTemplate(visitIncontinenzaMTemplate);

export default visitIncontinenzaMTemplate;
