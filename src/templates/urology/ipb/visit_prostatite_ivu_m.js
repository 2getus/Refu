// src/templates/urology/ipb/visit_prostatite_ivu_m.js
// Template dedicato: Visita Urologica — Prostatite & IVU maschili (standard XWAY per RefU).
// Basato su EAU Guidelines on Urological Infections (2026) e Chronic Pelvic Pain / PPPS (2026).

import { registerTemplate } from '../../index';

export const visitProstatiteIvuMTemplate = {
  id: 'visit_prostatite_ivu_m',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'ipb',
  iconId: 'ipb',
  label: 'Visita Urologica — Prostatite / IVU uomo',
  shortLabel: 'Prostatite / IVU uomo',
  badge: 'EAU Infections 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica con raccolta anamnestica, revisione della documentazione clinico-microbiologica in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA\n' +
      '[Comorbidità, diabete/immunosoppressione, pregressi episodi di prostatite/IVU, cateterismi o procedure urologiche recenti, allergie farmacologiche, terapia antibiotica negli ultimi 6 mesi (in particolare fluorochinoloni)].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia antibiotica in corso o recente, alfa-litici, FANS/analgesici, terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Quadro localizzato vs sistemico: febbre/brividi, disuria, stranguria, pollachiuria, urgenza, dolore perineale/sovrapubico/lombare, eventuale secrezione uretrale o dolore scrotale/post-eiaculatorio, durata dei sintomi (acuta vs cronica/ricorrente), eventuale catetere vescicale a dimora].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Stato febbrile/apiretico, addome (assenza/presenza di globo vescicale), manovra di Giordano dx/sx, genitali esterni/epididimi/didimi; esplorazione rettale (DRE) SOLO se eseguita — evitare massaggio prostatico in fase acuta].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Esame urine/dipstick (leucociti, nitriti), urinocoltura con antibiogramma, eventuale test di Meares-Stamey (2 o 4 bicchieri) o ricerca patogeni atipici/NAAT su primo getto, emocromo/PCR/emocolture se quadro sistemico, PSA solo se già in visione (segnalando possibile rialzo flogistico), ecografia apparato urinario/RPM o TRUS se eseguita].',
    conclusioni:
      'Quadro clinico compatibile con [IVU localizzata / IVU sistemica — prostatite batterica acuta / prostatite batterica cronica / sindrome del dolore prostatico primario (PPPS) / epididimite / uretrite], [con/senza] fattori ostruttivi o residuo post-minzionale significativo.',
    indicazioni:
      '- Accertamenti microbiologici / strumentali: [urinocoltura con antibiogramma prima dell’avvio o della modifica della terapia / test di Meares-Stamey / NAAT su primo getto / ecografia con RPM o TRUS se sospetto ascesso].\n' +
      '- Terapia: [schema mirato su antibiogramma o empirico secondo quadro localizzato vs sistemico, durata e supporto sintomatico/alfa-litico se indicato].\n' +
      '- Controlli e sicurezza: [rivalutazione clinica e/o ripetizione PSA non prima della risoluzione completa della flogosi]. Accesso urgente in PS in caso di febbre elevata/brividi, peggioramento sistemico o ritenzione urinaria acuta.',
  },

  requiredParameters: [
    'Distinzione clinica tra IVU localizzata (senza febbre/segni sistemici) e IVU sistemica (febbre, brividi, prostatite acuta, pielonefrite, sepsi)',
    'Esposizione antibiotica negli ultimi 6 mesi (in particolare fluorochinoloni), allergie, cateterismi o procedure urologiche recenti',
    'Sintomatologia urinaria, perineale/pelvica, uretrale o scrotale e durata del quadro (acuto vs cronico/ricorrente)',
    'Esame obiettivo effettivamente eseguito (mai inventare DRE; mai eseguire massaggio prostatico in prostatite batterica acuta)',
    'Esami microbiologici ed ematochimici in visione con date (dipstick, urinocoltura + antibiogramma, eventuale Meares-Stamey/NAAT, PCR/emocromo, RPM)',
    'Piano diagnostico-terapeutico coerente con stewardship antibiotica EAU 2026 e criteri di accesso urgente',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Terminologia EAU Urological Infections 2026: NON usare più i termini "IVU complicata / non complicata"; classifica sempre in IVU localizzata (es. cistite senza segni sistemici) vs IVU sistemica (es. prostatite batterica acuta, pielonefrite, urosepsi).',
    'Sicurezza in prostatite batterica acuta (ABP): vieta e non proporre MAI il massaggio prostatico; richiedi urinocoltura (ed emocromo/emocolture nei quadri sistemici), valuta eventuale ecografia/TRUS in casi selezionati per escludere ascesso prostatico e tratta come IVU sistemica.',
    'Stewardship fluorochinoloni (direttiva UE / EAU 2026): NON proporre ciprofloxacina o altri fluorochinoloni come terapia empirica di IVU sistemica in pazienti afferenti a reparti urologici o che hanno assunto fluorochinoloni negli ultimi 6 mesi; usali solo quando espressamente indicati (es. prostatite batterica cronica confermata, 4-6 settimane) o su antibiogramma mirato.',
    'Prostatite batterica cronica (CBP) vs Sindrome del dolore prostatico primario (PPPS/CPPS): distingui l’infezione documentata (test di Meares-Stamey a 2 o 4 bicchieri e ricerca patogeni atipici Chlamydia/Mycoplasma; non basare la diagnosi di CBP sulla sola spermiocoltura) dalla PPPS (approccio multimodale, eventuale NIH-CPSI e alfa-bloccante se durata <1 anno).',
    'Paziente cateterizzato (CA-UTI): non trattare la batteriuria asintomatica nel portatore di catetere (salvo prima di procedure urologiche traumatiche); in caso di CA-UTI sintomatica, raccomanda sostituzione/rimozione del catetere prima della terapia e prelievo di urinocoltura.',
    'Se presenti secrezione uretrale o dolore scrotale acuto: valorizza NAAT su primo getto per Chlamydia/Gonorrea nell’uretrite/epididimite e segnala l’esclusione urgente di torsione testicolare nel dolore scrotale acuto unilaterale improvviso.',
    'Non inventare mai valori di laboratorio, germi, antibiogrammi o reperti obiettivi (inclusa la DRE) non presenti negli appunti.',
  ],
};

registerTemplate(visitProstatiteIvuMTemplate);

export default visitProstatiteIvuMTemplate;
