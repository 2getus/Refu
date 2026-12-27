// src/templates/urology/ipb/visit_ipb.js
// Template dedicato: Visita Urologica — IPB / LUTS maschili (standard XWAY per RefU).
// Basato su EAU Guidelines on Non-Neurogenic Male LUTS (2026).

import { registerTemplate } from '../../index';

export const visitIpbTemplate = {
  id: 'visit_ipb',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'ipb',
  iconId: 'ipb',
  label: 'Visita Urologica — IPB / LUTS',
  shortLabel: 'IPB / LUTS',
  badge: 'EAU Male LUTS',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA\n' +
      '[Comorbidità cardiovascolari/metaboliche/neurologiche, disturbi del sonno, interventi chirurgici, allergie, familiarità oncologica, pregresse biopsie prostatiche con anno].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia urologica in atto (alfa-litico, 5-ARI, antimuscarinico, beta-3 agonista, PDE5i, Serenoa repens) con dosaggio e orario; diuretici, anticoagulanti/antiaggreganti e terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[LUTS della fase di svuotamento (mitto ipovalido, esitazione, sforzo, gocciolamento terminale), LUTS della fase di riempimento (pollachiuria, urgenza, incontinenza da urgenza) e nicturia; impatto sulla qualità di vita / eventuale IPSS; funzione sessuale ed eiaculatoria; eventuali episodi di RAU, IVU ricorrenti o macroematuria].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Addome trattabile, assenza di globo vescicale; logge renali; genitali esterni; esplorazione rettale (DRE) SOLO se eseguita: dimensioni stimate, consistenza, superficie, margini, dolorabilità, assenza di noduli sospetti].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[PSA totale con data, confronto storico e eventuale PSAD; esame urine/urinocoltura; creatinina/eGFR se presenti; ecografia apparato urinario/FAST: diametri e volume prostatico (mL), pareti vescicali/diverticoli/litiasi, reni/idronefrosi, residuo post-minzionale (RPM); uroflussometria (Qmax, volume vuotato) o diario minzionale 3 giorni se in visione].',
    conclusioni:
      'Quadro clinico-strumentale compatibile con ipertrofia prostatica benigna (IPB/BPO) con LUTS prevalentemente [di svuotamento / di riempimento / misti], volume prostatico [mL] e residuo post-minzionale [mL], profilo biochimico [rassicurante / da rivalutare].',
    indicazioni:
      '- Terapia: [attesa vigile / avvio, conferma o switch farmacologico con posologia, orario e informativa su efficacia/effetti collaterali].\n' +
      '- Norme comportamentali: [riduzione irritanti vescicali e introito idrico serale se nicturia].\n' +
      '- Accertamenti / Follow-up: [diario minzionale 3 giorni, esame urine, PSA, uroflussometria con RPM, rivalutazione urologica a mesi].\n' +
      '- Nota di sicurezza: anticipare la valutazione o accedere in PS in caso di febbre, macroematuria o ritenzione urinaria acuta.',
  },

  requiredParameters: [
    'Anamnesi remota e fattori influenti (comorbidità, chirurgia, allergie, familiarità, pregresse biopsie)',
    'Terapia farmacologica in atto (farmaco, dosaggio, orario; eventuali diuretici/anticoagulanti)',
    'LUTS distinti in fase di svuotamento, fase di riempimento e nicturia + eventuale IPSS/QoL e funzione sessuale',
    'Esame obiettivo effettivamente eseguito (mai inventare o dare per normale la DRE se non annotata)',
    'Esami in visione con date: esame urine, PSA/trend/PSAD, volume prostatico (mL), RPM (mL), eventuale Qmax o diario minzionale',
    'Presenza o assenza di complicanze/indicazioni chirurgiche assolute (RAU ricorrente, IVU ricorrenti, calcoli/diverticoli vescicali, idronefrosi, macroematuria refrattaria)',
    'Piano terapeutico dettagliato, counseling, tempistica di follow-up e nota di sicurezza',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, coerente con la refertazione ambulatoriale pronta per copia-incolla.',
    'Distingui chiaramente sintomi di svuotamento, sintomi di riempimento e nicturia; integra la funzione sessuale se annotata.',
    'Non inventare mai valori numerici (PSA, PSAD, volume prostatico, Qmax, RPM, IPSS) né dare per eseguita o normale la DRE se non presente negli appunti.',
    'Allineamento EAU Male LUTS 2026 — Terapia medica: alfa1-bloccanti per LUTS moderati-severi; 5-ARI (da soli o in associazione ad alfa1-bloccante) se volume prostatico >40 mL o rischio di progressione, segnalando il counseling su latenza d’effetto ed effetti sessuali; antimuscarinici o beta3-agonisti per prevalenti sintomi di riempimento.',
    'Regola di sicurezza EAU su RPM: NON suggerire o validare antimuscarinici (né associazione alfa-litico + antimuscarinico) se il residuo post-minzionale (RPM) è >150 mL.',
    'Allineamento EAU su opzioni mirate: PDE5i (es. tadalafil) nei LUTS moderati-severi con o senza DE; Serenoa repens estratto esanico se il paziente desidera evitare effetti collaterali sessuali (segnalando efficacia modesta).',
    'Allineamento EAU su nicturia: se prevalente, valorizza diario minzionale di 3 giorni e cause sistemiche/disturbi del sonno; se viene prescritta desmopressina per poliuria notturna, ricorda il monitoraggio della sodiemia (basale, giorno 3, giorno 7, 1 mese e periodico, con cautela >65 anni).',
    'Allineamento EAU su indicazioni chirurgiche: evidenzia l’indicazione a trattamento disostruttivo in caso di RAU ricorrente/refrattaria, incontinenza da rigurgito, IVU ricorrenti, calcolosi o diverticoli vescicali, macroematuria refrattaria da IPB, dilatazione delle alte vie/IRC da BPO, oppure fallimento della terapia medica.',
    'Chiudi sempre le Indicazioni con tempistiche di controllo definite e criteri chiari di anticipazione.',
  ],
};

registerTemplate(visitIpbTemplate);

export default visitIpbTemplate;
