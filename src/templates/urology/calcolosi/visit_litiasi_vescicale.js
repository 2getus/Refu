// src/templates/urology/calcolosi/visit_litiasi_vescicale.js
// Template dedicato: Visita Urologica — Litiasi Vescicale (standard XWAY per RefU).
// Basato su EAU Guidelines on Urolithiasis — Bladder Stones (2026).

import { registerTemplate } from '../../index';

export const visitLitiasiVescicaleTemplate = {
  id: 'visit_litiasi_vescicale',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'calcolosi',
  iconId: 'calcolosi',
  label: 'Visita Urologica — Litiasi Vescicale',
  shortLabel: 'Litiasi vescicale',
  badge: 'EAU Urolithiasis 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica ambulatoriale per inquadramento di litiasi vescicale, con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA\n' +
      '[Fattori predisponenti: IPB/ostruzione cervico-uretrale (BPO), stenosi uretrale, vescica neurologica, cateterismo a dimora o intermittente, corpi estranei/stent/mesh, diverticoli vescicali, ampliamento vescicale o derivazione urinaria continente, pregressa litiasi delle alte vie (calcoli migratori), infezioni urinarie ricorrenti, allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Alfa-litici/5-ARI, terapia alcalinizzante, antibiotici recenti, anticoagulanti/antiaggreganti e terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Sintomi della fase di svuotamento (mitto ipovalido, interruzione improvvisa del mitto), disuria/stranguria, pollachiuria, dolore sovrapubico o irradiato al glande/perineo, macroematuria terminale, episodi di RAU o IVU ricorrenti].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Addome (trattabilità, esclusione di globo vescicale), logge renali, genitali esterni; esplorazione rettale (DRE) SOLO se eseguita (stima volume prostatico e caratteristiche)].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Ecografia vescicale/apparato urinario (numero e dimensioni in mm dei calcoli vescicali, mobilità al decubito, volume prostatico, diverticoli, RPM, stato delle alte vie); eventuale uretrocistoscopia, TC addome-pelvi o Rx KUB in visione; uroflussometria (Qmax, curva) e RPM; esame urine/dipstick (pH urinario, leucociti, nitriti, emazie) e urinocoltura; eventuale analisi chimico-fisica di calcoli pregressi (IR/XRD) o esami metabolici].',
    conclusioni:
      'Quadro clinico-strumentale compatibile con litiasi vescicale [primaria / secondaria a BPO o disfunzione vescicale / migratoria] ([numero e dimensioni mm]), [con/senza] ostruzione cervico-uretrale e residuo post-minzionale significativo ([mL]).',
    indicazioni:
      '- Inquadramento eziologico obbligatorio: [uroflussometria con RPM, dipstick/pH urinario e urinocoltura; valutazione metabolica e analisi del calcolo; in casi selezionati imaging alte vie e/o uretrocistoscopia/uretrografia].\n' +
      '- Programma terapeutico: [astensione se piccolo calcolo migratorio asintomatico / chemolisi orale alcalinizzante (target pH urinario >6.5 con monitoraggio regolare) se calcolo radiotrasparente o noto di acido urico / cistolitotrissia endoscopica transuretrale (preferibilmente con strumento a flusso continuo) — o approccio percutaneo/open se non praticabile o calcoli molto voluminosi — associata, se indicato, al trattamento della causa ostruttiva sottostante (es. disostruzione prostatica/TURP) previa urinocoltura negativa].\n' +
      '- Prevenzione e follow-up: [irrigazioni vescicali periodiche con soluzione fisiologica in caso di ampliamento vescicale, reservoir continente o vescica neurologica (in assenza di disreflessia autonomica); follow-up ecografico/clinico personalizzato in base alla correzione della causa funzionale e al rischio metabolico]. Accesso urgente in PS in caso di ritenzione urinaria acuta, febbre o macroematuria con coaguli.',
  },

  requiredParameters: [
    'Classificazione eziologica e fattori predisponenti (calcolo primario, secondario a BPO/stenosi/vescica neurologica/diverticoli/ampliamento vescicale/corpi estranei, o migratorio dalle alte vie)',
    'Sintomatologia urinaria (interruzione del mitto, disuria, dolore sovrapubico/irradiato, ematuria, IVU ricorrenti, RAU)',
    'Esame obiettivo mirato (esclusione globo vescicale; mai inventare DRE se non eseguita)',
    'Imaging in visione (ecografia come prima linea; eventuale cistoscopia, TC o KUB con numero e dimensioni dei calcoli, volume prostatico, RPM)',
    'Studio obbligatorio della causa sottostante: uroflussometria + RPM, dipstick/pH urinario ± urinocoltura, valutazione metabolica/analisi del calcolo',
    'Strategia terapeutica (chemolisi orale vs cistolitotrissia transuretrale/percutanea/open + correzione della causa ostruttiva) e follow-up personalizzato',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Allineamento EAU Urolithiasis 2026 — Diagnostica: ecografia come imaging di prima linea nei sintomi suggestivi di litiasi vescicale; in caso di ecografia negativa ma sintomi persistenti, indica uretrocistoscopia, TC o Rx KUB (ricordando la maggiore sensibilità di cistoscopia e TC rispetto a US e KUB nell’adulto).',
    'Allineamento EAU 2026 — Ricerca obbligatoria della causa: in tutti i pazienti con calcolosi vescicale valorizza lo studio della causa predisponente mediante uroflussometria e residuo post-minzionale (RPM), dipstick/pH urinario ± urinocoltura e valutazione metabolica/analisi del calcolo; in casi selezionati (storia di litiasi o dolore lombare, sospetta stenosi/anomalia) considera imaging delle alte vie e/o uretrocistoscopia o uretrografia.',
    'Allineamento EAU 2026 — Gestione terapeutica: i calcoli migratori asintomatici possono essere osservati; i calcoli primari e secondari richiedono di norma trattamento attivo. Proponi chemolisi orale alcalinizzante (citrato alcalino o bicarbonato di sodio con target pH urinario >6.5 e monitoraggio regolare) per calcoli radiotrasparenti o noti di acido urico. Per il trattamento attivo nell’adulto, la cistolitotrissia transuretrale (preferibilmente con strumento a flusso continuo) è la prima scelta; cistolitotrissia percutanea se la via transuretrale non è possibile/consigliabile; cistolitotomia open come opzione per calcoli molto voluminosi.',
    'Trattamento della causa sottostante e prevenzione: ricorda di integrare nel piano chirurgico la correzione dell’eventuale ostruzione cervico-uretrale (es. TURP/enucleazione) se indicata e di eseguire sempre urinocoltura pre-procedurale. Nei pazienti con ampliamento vescicale, derivazione continente o vescica neurologica (senza storia di disreflessia autonomica), valorizza irrigazioni regolari con soluzione fisiologica per ridurre le recidive.',
    'Follow-up personalizzato: modula i controlli in base alla possibilità di trattare la predisposizione funzionale/ostruttiva sottostante e al rischio metabolico.',
    'Non inventare mai valori numerici (mm, Qmax, RPM, pH, volume prostatico) né riclassificare autonomamente imaging esterno.',
  ],
};

registerTemplate(visitLitiasiVescicaleTemplate);

export default visitLitiasiVescicaleTemplate;
