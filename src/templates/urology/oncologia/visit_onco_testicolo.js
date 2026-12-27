// src/templates/urology/oncologia/visit_onco_testicolo.js
// Template dedicato: Visita Urologica — Neoformazione Testicolare / Tumore del Testicolo (standard XWAY per RefU).
// Basato su EAU Guidelines on Testicular Cancer (2026) e EAU Sexual & Reproductive Health (crioconservazione).

import { registerTemplate } from '../../index';

export const visitOncoTesticoloTemplate = {
  id: 'visit_onco_testicolo',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'oncologia',
  iconId: 'oncologia',
  label: 'Visita Urologica — Neoformazione Testicolare',
  shortLabel: 'Neoformazione testicolare',
  badge: 'EAU Testicular 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica oncologica prioritaria / di follow-up per neoformazione testicolare, con raccolta anamnestica, revisione degli esami clinico-strumentali in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E ONCOLOGICA\n' +
      '[Età, fattori di rischio (criptorchidismo, pregresso tumore testicolare controlaterale, familiarità di primo grado, infertilità/ipotrofia testicolare <12 mL, microlitiasi con fattori di rischio), desiderio di paternità / eventuale crioconservazione del liquido seminale già eseguita; se post-operatorio/follow-up: data di orchifunicolectomia inguinale (o chirurgia testis-sparing), istologia WHO 2022 (seminoma puro vs non-seminoma con percentuali delle componenti, invasione linfovascolare LVI, invasione rete testis/ilo/funicolo, GCNIS), stadio pTNM 2025, gruppo prognostico IGCCCG, eventuali terapie adiuvanti/chemioterapia (carboplatino/BEP/EP), radioterapia o RPLND].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia domiciliare, eventuale terapia sostitutiva con testosterone, anticoagulanti/antiaggreganti, allergie farmacologiche o a mezzo di contrasto].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Modalità d’esordio (nodulo/tumefazione testicolare indolente, reperto ecografico incidentale, senso di peso/dolore scrotale), sintomi sistemici/sospetti secondarismi (dolore lombare/addominale, tosse/dispnea, ginecomastia), funzione sessuale].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Esame obiettivo genitale: sede, lato, consistenza, dimensioni e mobilità della lesione intratesticolare vs extratesticolare, valutazione del testicolo controlaterale; esame addominale (masse retroperitoneali), esame toracico (eventuale ginecomastia) e stazioni linfonodali sovraclaveari].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Marcatori tumorali sierici (AFP, beta-hCG, LDH) con data — pre- e/o post-orchifunicolectomia (categoria S0-S3); ecografia scrotale ad alta frequenza (>10 MHz) con sede intra-/extratesticolare, dimensioni, vascolarizzazione e caratterizzazione del testicolo controlaterale (volume, eventuali microcalcificazioni/lesioni); stadiazione in visione: TC torace-addome-pelvi con mdc (o RM addome-pelvi nel follow-up), eventuale RM encefalo/rachide se metastasi polmonari multiple, gruppo IGCCCG poor-prognosis o sintomi].',
    conclusioni:
      '[Sintesi clinico-oncologica integrata: sospetta neoformazione testicolare [destra/sinistra] con indicazione a percorso chirurgico prioritario, oppure tumore germinale del testicolo [seminoma / non-seminoma] [pTNM 2025, stadio clinico CS I/II/III, marcatori S0-S3, gruppo IGCCCG] in [sorveglianza attiva / discussione adiuvante / post-chemioterapia / follow-up libero da recidiva]].',
    indicazioni:
      '- Accertamenti prioritari / Stadiazione: [dosaggio urgente di AFP, beta-hCG e LDH pre-operatori (e controllo post-orchifunicolectomia fino a normalizzazione) / ecografia scrotale bilaterale >10 MHz se mancante / TC torace-addome-pelvi con mdc per stadiazione (omettendo PET-FDG e scintigrafia ossea nella stadiazione iniziale)].\n' +
      '- Preservazione fertilità e percorso chirurgico: [crioconservazione del liquido seminale (o onco-TESE contestuale in caso di azoospermia/grave alterazione seminale) PRIMA dell’orchifunicolectomia o di terapie gonadotossiche; programmazione prioritaria di orchifunicolectomia radicale per via inguinale (o testis-sparing solo con esame estemporaneo se elevata probabilità di lesione benigna/casi selezionati); proposta di protesi testicolare e discussione su eventuale biopsia del testicolo controlaterale nei pazienti ad alto rischio di GCNIS (volume <12 mL, criptorchidismo, età <40 anni)].\n' +
      '- Gestione post-operatoria e follow-up: [discussione multidisciplinare (GOM): in CS I seminoma sorveglianza preferita (o 1 ciclo carboplatino AUC 7 se fattori di rischio; evitare RT adiuvante di routine); in CS I non-seminoma sorveglianza o strategia risk-adapted su LVI (1 ciclo BEP se LVI+); nei casi metastatici trattamento secondo IGCCCG; autopalpazione del testicolo residuo e informativa ai familiari maschi di primo grado; follow-up strutturato con marcatori + visita + imaging (riducendo radiazioni con RM ove appropriato) e sorveglianza a lungo termine su ipogonadismo, funzione sessuale e rischio cardiovascolare].',
  },

  requiredParameters: [
    'Scenario clinico (prima valutazione prioritaria di massa testicolare vs discussione istologica post-orchifunicolectomia vs follow-up/sorveglianza vs malattia metastatica)',
    'Esame obiettivo completo: testicolo interessato e controlaterale, addome, torace (ginecomastia) e linfonodi sovraclaveari',
    'Ecografia scrotale bilaterale ad alta frequenza (>10 MHz) con sede intra-/extratesticolare, dimensioni e stato del testicolo controlaterale',
    'Marcatori tumorali sierici (AFP, beta-hCG, LDH) con date pre- e post-operatorie',
    'Counseling su crioconservazione del liquido seminale (o onco-TESE), proposta di protesi testicolare ed eventuale biopsia controlaterale (GCNIS)',
    'Se post-operatorio: istologia WHO 2022, pTNM 2025, LVI, stadio clinico, gruppo IGCCCG, piano terapeutico e calendario di follow-up',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Priorità clinica: tratta sempre il sospetto di neoformazione testicolare come percorso oncologico prioritario; mai eseguire biopsia trans-scrotale o accesso scrotale (l’accesso chirurgico standard è l’orchifunicolectomia radicale inguinale).',
    'Non inventare mai valori numerici (AFP, beta-hCG, LDH, dimensioni in mm/cm, volumi testicolari, stadi pTNM) né riclassificare autonomamente imaging esterno.',
    'Diagnostica e Esame obiettivo EAU 2026: includi valutazione di entrambi i testicoli, addome, torace (ginecomastia) e stazioni sovraclaveari. Ecografia scrotale ad alta frequenza (>10 MHz) bilaterale obbligatoria. Richiedi AFP, beta-hCG e LDH PRIMA e DOPO l’orchifunicolectomia (ricorda che marcatori normali non escludono la neoplasia, che la persistenza/salita post-operatoria suggerisce malattia metastatica e che un rialzo significativo di AFP nel seminoma fa sospettare una componente non-seminomatosa).',
    'Stadiazione EAU 2026: TC torace-addome-pelvi con mdc (differibile dopo l’istologia in caso di piccole masse indeterminate); RM addome-pelvi comparabile alla TC ma NON in sostituzione della TC torace; NON usare FDG-PET/TC né scintigrafia ossea nella stadiazione iniziale; RM encefalo/rachide in caso di metastasi polmonari multiple, IGCCCG poor-prognosis o sintomi neurologici.',
    'Fertilità, Protesi e Chirurgia conservativa EAU 2026: proponi SEMPRE la crioconservazione del liquido seminale prima dell’orchifunicolectomia o di qualsiasi terapia gonadotossica (e onco-TESE al momento dell’orchifunicolectomia se azoospermia o grave alterazione seminale); offri SEMPRE la protesi testicolare nei pazienti candidati a orchifunicolectomia; la chirurgia testis-sparing (TSS) va discussa solo accompagnata da esame istologico estemporaneo (es. elevata probabilità di lesione benigna); discuti biopsia del testicolo controlaterale per GCNIS nei pazienti ad alto rischio (volume <12 mL, storia di criptorchidismo, età <40 anni).',
    'Gestione per stadio EAU 2026: usa WHO 2022, TNM 2025 e gruppi prognostici IGCCCG. Seminoma CS I: sorveglianza come opzione preferita; 1 dose di carboplatino AUC 7 se terapia adiuvante considerata; nessun trattamento adiuvante nei pazienti a rischio molto basso; non eseguire radioterapia adiuvante di routine. Non-seminoma CS I: sorveglianza o approccio risk-adapted basato su invasione linfovascolare (LVI+: 1 ciclo BEP; LVI-: sorveglianza; NS-RPLND opzione selezionata). CS IIA NSGCT a marcatori negativi: NS-RPLND in centro esperto oppure ristadiazione a 6 settimane se linfonodi <2 cm. Malattia metastatica (>=IIC): chemioterapia (3-4 cicli BEP secondo IGCCCG) e resezione delle masse residue >1 cm nel non-seminoma a marcatori normalizzati.',
    'Follow-up e Survivorship EAU 2026: adotta protocolli risk-adapted (seminoma CS I: marcatori + visita 2 volte/anno per 3 anni poi 1/anno fino al 5° anno, TC/RM addome-pelvi 2 volte/anno anni 1-2 poi a 36 e 60 mesi; non-seminoma CS I in AS: marcatori + visita 4 volte/anno anni 1-2, 2 volte anno 3, 1-2 volte anni 4-5, Rx torace 2 volte/anno anni 1-2 e a 36/60 mesi se LVI+, TC/RM addome-pelvi 2 volte anno 1, 24, 36 e 60 mesi). Incoraggia l’autopalpazione testicolare (anche per i familiari maschi di primo grado) e il monitoraggio a lungo termine per ipogonadismo, disfunzione sessuale e rischio cardiovascolare.',
  ],
};

registerTemplate(visitOncoTesticoloTemplate);

export default visitOncoTesticoloTemplate;
