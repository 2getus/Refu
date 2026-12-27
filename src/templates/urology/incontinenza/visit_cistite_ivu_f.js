// src/templates/urology/incontinenza/visit_cistite_ivu_f.js
// Template dedicato: Visita Urologica — Cistite Acuta & IVU Ricorrenti Femminili (standard XWAY per RefU).
// Basato su EAU Guidelines on Urological Infections (2026).

import { registerTemplate } from '../../index';

export const visitCistiteIvuFTemplate = {
  id: 'visit_cistite_ivu_f',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'incontinenza',
  iconId: 'incontinenza',
  label: 'Visita Urologica — Cistite / IVU ricorrenti',
  shortLabel: 'Cistite / IVU ricorrenti',
  badge: 'EAU Infections 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica ambulatoriale per inquadramento di cistite acuta o infezioni delle vie urinarie (IVU) ricorrenti femminili, con raccolta anamnestica, revisione degli esami microbiologici/strumentali in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E GINECOLOGICA\n' +
      '[Età, stato menopausale / sindrome genito-urinaria della menopausa (GSM), gravidanza (se applicabile), frequenza degli episodi (>=3/anno o >=2 negli ultimi 6 mesi), correlazione con i rapporti sessuali, pregresse anomalie anatomiche/litiasi/prolasso/chirurgia pelvica, diabete/immunosoppressione, stipsi, esposizione antibiotica recente (in particolare fluorochinoloni negli ultimi 6 mesi) e allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Antibiotici in corso o recenti, terapie preventive già tentate (estrogeni vaginali, metenamina ippurato, probiotici, fitoterapici, D-mannosio, mirtillo rosso, instillazioni di acido ialuronico/condroitin solfato), terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Distinzione tra quadro localizzato (disuria, pollachiuria, urgenza, dolore sovrapubico, eventuale macroematuria) e segni sistemici (febbre, brividi, dolore lombare/nausea); assenza o presenza di perdite/irritazione vaginale; eventuali sintomi ostruttivi o residuo post-minzionale riferito; verifica se gli episodi precedenti erano sintomatici o semplice batteriuria asintomatica].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Stato febbrile/apiretico, addome (trattabilità, dolorabilità sovrapubica), manovra di Giordano dx/sx; esame uroginecologico SOLO se eseguito (trofismo vulvo-vaginale, eventuale prolasso/cistocele)].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Esame urine/dipstick (leucociti, nitriti, emazie), urinocolture con antibiogramma (date, germi isolati, profili di resistenza/ESBL); eventuale ecografia apparato urinario con valutazione del residuo post-minzionale (RPM) o cistoscopia se già eseguite e clinicamente indicate].',
    conclusioni:
      'Quadro clinico-microbiologico compatibile con [IVU localizzata — cistite acuta / cistite ricorrente (>=3 episodi/anno o >=2 in 6 mesi) / IVU sistemica — sospetta pielonefrite / batteriuria asintomatica (non meritevole di terapia antibiotica)], in paziente [pre-menopausale / post-menopausale].',
    indicazioni:
      '- Accertamenti: [urinocoltura con antibiogramma (obbligatoria nelle cistiti ricorrenti, nei sintomi persistenti/recidivanti entro 4 settimane, nei quadri atipici/sistemici, in gravidanza o ad alto rischio di resistenze); evitare esami invasivi di routine (cistoscopia/ecografia addome completo) in donne <40 anni senza fattori di rischio; imaging delle vie urinarie se sospetta pielonefrite/IVU sistemica].\n' +
      '- Gestione dell’episodio acuto (se sintomatico): [strategia antibiotic-sparing / sintomatica condivisa nei casi idonei non geriatrici, oppure antibiotico di prima linea per cistite (fosfomicina trometamolo, nitrofurantoina, pivmecillinam o nitroxolina; evitare aminopenicilline e fluorochinoloni); in caso di pielonefrite non usare nitrofurantoina, fosfomicina orale o pivmecillinam].\n' +
      '- Prevenzione delle recidive (approccio graduale non-antibiotico in prima linea): [aumento dell’introito idrico (pre-menopausa) | terapia estrogenica vaginale locale (post-menopausa) | metenamina ippurato (in assenza di anomalie delle vie urinarie) | eventuali probiotici mirati, fitoterapici (xiloglucano/ibisco/propoli o Centaurium/Levisticum/Rosmarinus), mirtillo rosso o D-mannosio (con informativa sul livello di evidenza) | instillazioni endovescicali di acido ialuronico +/- condroitin solfato nei casi refrattari | profilassi antibiotica continua o post-coitale SOLO dopo fallimento delle misure non antibiotiche].\n' +
      '- Nota di sicurezza: non trattare eventuali urinocolture positive in assenza di sintomi (salvo gravidanza o procedure urologiche con breccia mucosale); accesso urgente in PS in caso di febbre >38°C, brividi o dolore lombare.',
  },

  requiredParameters: [
    'Distinzione clinica tra IVU localizzata (cistite senza febbre/brividi), IVU sistemica (pielonefrite/sepsi) e batteriuria asintomatica',
    'Frequenza e cronologia degli episodi (criterio cistite ricorrente: >=3/anno o >=2 in 6 mesi), eventuale correlazione post-coitale e stato menopausale/gravidanza',
    'Presenza/assenza di sintomi vaginali (perdite/irritazione) e fattori di rischio urologici (litiasi, prolasso, RPM, catetere)',
    'Esame obiettivo mirato (apiressia/febbre, Giordano dx/sx; mai inventare esame ginecologico se non eseguito)',
    'Documentazione microbiologica in visione con date (dipstick, urinocolture + antibiogramma, profili di resistenza) ed eventuale RPM',
    'Piano terapeutico e preventivo a gradini coerente con EAU 2026 (stewardship antibiotica + profilassi non-antibiotica prima di quella antibiotica) e red flags',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Terminologia EAU Urological Infections 2026: NON usare più i termini "IVU non complicata / complicata"; classifica sempre in IVU localizzata (cistite) vs IVU sistemica (pielonefrite, urosepsi).',
    'Batteriuria asintomatica (ASB) EAU 2026: ribadisci di NON eseguire screening né trattare la batteriuria asintomatica in donne senza fattori di rischio, post-menopausali, diabetiche ben compensate, anziane istituzionalizzate, con basso tratto disfunzionale/ricostruito, trapiantate renali o con IVU ricorrenti; tratta la ASB solo prima di procedure urologiche con breccia mucosale o in gravidanza.',
    'Cistite acuta — Diagnostica e Terapia EAU 2026: la diagnosi si basa su storia mirata (disuria, pollachiuria, urgenza) in assenza di secrezioni/irritazione vaginale (+ dipstick). Richiedi urinocoltura in caso di sospetta IVU sistemica, sintomi persistenti/recidivanti entro 4 settimane dalla terapia, sintomi atipici, alto rischio di germi multiresistenti o gravidanza. Discuti l’opzione antibiotic-sparing/non antibiotica con decisione condivisa nelle pazienti non geriatriche. Antibiotici di prima linea: fosfomicina trometamolo, pivmecillinam, nitrofurantoina o nitroxolina; NON prescrivere aminopenicilline né fluorochinoloni per la cistite.',
    'Pielonefrite / IVU sistemica EAU 2026: richiede esame urine, urinocoltura con antibiogramma e imaging delle vie urinarie per escludere ostruzioni/urgenze; NON usare mai nitrofurantoina, fosfomicina orale o pivmecillinam per trattare la pielonefrite.',
    'Cistite ricorrente (>=3 episodi/anno o >=2 in 6 mesi) EAU 2026: conferma sempre la diagnosi con urinocoltura; NON eseguire di routine un workup invasivo/estensivo (cistoscopia, ecografia addome completo) in donne <40 anni senza fattori di rischio. Privilegia prima le misure non antibiotiche: aumento introito idrico in pre-menopausa; estrogeni vaginali locali in post-menopausa (raccomandazione forte); metenamina ippurato nelle donne senza anomalie delle vie urinarie (raccomandazione forte); probiotici mirati, combinazioni fitoterapiche (xiloglucano+ibisco+propoli o Centaurium+Levisticum+Rosmarinus), cranberry o D-mannosio (informando sul livello di evidenza debole/contraddittorio per cranberry e D-mannosio); instillazioni endovescicali di acido ialuronico +/- condroitin solfato se approcci meno invasivi inefficaci. Riserva la profilassi antibiotica continua o post-coitale SOLO al fallimento degli interventi non antibiotici.',
    'Non inventare mai germi, antibiogrammi, valori di RPM o reperti obiettivi non presenti negli appunti.',
  ],
};

registerTemplate(visitCistiteIvuFTemplate);

export default visitCistiteIvuFTemplate;
