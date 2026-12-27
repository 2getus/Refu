// src/templates/urology/andrologia/visit_andro_de.js
// Template dedicato: Visita Urologica / Andrologica — Disfunzione Erettile (DE) & Ipogonadismo (LOH) (standard XWAY per RefU).
// Basato su EAU Guidelines on Sexual and Reproductive Health (2026).

import { registerTemplate } from '../../index';

export const visitAndroDeTemplate = {
  id: 'visit_andro_de',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'andrologia',
  iconId: 'andrologia',
  label: 'Visita Andrologica — DE / Ipogonadismo',
  shortLabel: 'DE / Ipogonadismo',
  badge: 'EAU SRH 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica / andrologica per disfunzione erettile e/o sospetto ipogonadismo maschile, con raccolta anamnestica medico-sessuale, stratificazione del rischio cardiovascolare, revisione degli esami in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E CARDIOVASCOLARE\n' +
      '[Fattori di rischio cardiovascolari e metabolici (ipertensione, diabete, dislipidemia, obesità/sindrome metabolica, fumo), cardiopatia ischemica/scompenso/capacità di esercizio, storia personale o familiare di tromboembolismo venoso (TEV), patologie endocrine/ipofisarie, pregressa chirurgia pelvica/prostatectomia radicale o radioterapia, traumi pelvico-perineali, eventuale desiderio di paternità, storia oncologica (carcinoma prostatico o mammario), allergie farmacologiche].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[VERIFICA NITRATI / RIOCIGUAT (controindicazione assoluta a PDE5i); antipertensivi, beta-bloccanti, antidepressivi/SSRI, 5-ARI, oppioidi/corticosteroidi o altri farmaci interferenti con erezione/testosterone; eventuali PDE5i già assunti (molecola, dose, modalità di assunzione, efficacia e tollerabilità) o terapia sostitutiva con testosterone (TTh)].\n\n' +
      'ANAMNESI ANDROLOGICA E SESSUALE\n' +
      '[Disfunzione erettile (esordio improvviso vs graduale, situazionale vs costante, presenza/assenza di erezioni mattutine, eventuale score IIEF), desiderio sessuale/libido, sintomi suggestivi di ipogonadismo (astenia, calo libido, vampate, riduzione massa muscolare), eiaculazione/orgasmo, eventuali incurvamenti o dolore penieno (Malattia di La Peyronie), LUTS associati, aspettative del paziente/coppia].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Genitali esterni: pene e corpi cavernosi (esclusione/presenza di placche fibrose o deformità), didimi (sede, volume, consistenza), epididimi, funicoli; caratteri sessuali secondari, eventuale ginecomastia, BMI/circonferenza vita, pressione arteriosa se rilevata; esplorazione rettale (DRE) SOLO se eseguita].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Profilo glicemico-lipidico (glicemia a digiuno/HbA1c, colesterolo totale/LDL/HDL, trigliceridi — se non eseguito negli ultimi 12 mesi); profilo ormonale mattutino a digiuno (ore 07:00-10:00): testosterone totale (TT, con eventuale conferma su due prelievi distinti se <12 nmol/L), SHBG e testosterone libero calcolato (cFT), LH, FSH, prolattina (se calo libido/ipogonadismo secondario); emocromo/ematocrito (Hct) e PSA totale (se candidato o in corso di TTh); eventuale ecocolordoppler penieno dinamico o RM ipofisaria se indicati e in visione].',
    conclusioni:
      'Quadro andrologico compatibile con [disfunzione erettile (verosimilmente vasculogenica / mista / psicogena / post-chirurgica)] [e/o ipogonadismo (primario / secondario / da confermare su secondo prelievo mattutino)], con profilo di rischio cardiovascolare [basso / intermedio / alto secondo IV Princeton Consensus].',
    indicazioni:
      '- Accertamenti di completamento: [profilo glicemico-lipidico, testosterone totale mattutino a digiuno (07:00-10:00; ripetere su 2 prelievi se <12 nmol/L) + LH, FSH, SHBG/cFT, PRL (se calo libido/ipogonadismo secondario); RM ipofisaria se ipogonadismo secondario con PRL elevata, sintomi compressivi o TT <6 nmol/L; valutazione cardiologica/test da sforzo se rischio CV intermedio o alto prima di avviare terapia per DE].\n' +
      '- Modifiche dello stile di vita e counseling: [calo ponderale, attività fisica, cessazione fumo, ottimizzazione fattori CV/metabolici e revisione farmaci interferenti; eventuale supporto psico-sessuologico/CBT di coppia].\n' +
      '- Terapia per DE: [PDE5i come prima linea (previa conferma di assenza di nitrati/riociguat, con istruzioni dettagliate su meccanismo d’azione, tempistica di assunzione e stimolazione sessuale) | alternative: alprostadil topico/intrauretrale, iniezioni intracavernose (ICI), vacuum device, onde d’urto a bassa intensità (LI-SWT) in DE vasculogenica lieve o scarsa risposta a PDE5i, protesi peniena se refrattaria].\n' +
      '- Terapia per Ipogonadismo (solo se sintomi + TT <12 nmol/L confermato su 2 prelievi e assenza di desiderio di paternità): [TTh (preferendo formulazione in gel all’avvio nei pazienti ad alto rischio; terapia con gonadotropine se ipogonadismo secondario con desiderio di fertilità); monitoraggio di testosterone ed ematocrito a 3, 6, 12 mesi e poi annualmente (sospensione/aggiustamento se Hct >54%), e PSA secondo profilo clinico].\n' +
      '- Controlli: [rivalutazione clinica di efficacia, tollerabilità e aderenza a mesi].',
  },

  requiredParameters: [
    'Anamnesi sessuale completa (DE organica vs psicogena/mista, erezioni mattutine, eventuale IIEF, libido, eiaculazione, incurvamenti/Peyronie, aspettative del paziente)',
    'Stratificazione del rischio cardiovascolare (IV Princeton Consensus: basso, intermedio, alto) e fattori metabolici',
    'Verifica obbligatoria di terapia con nitrati o riociguat (controindicazione assoluta a PDE5i) e farmaci interferenti',
    'Esame obiettivo genitale/andrologico effettivamente eseguito (placche cavernose, volume testicolare, ginecomastia; mai inventare DRE)',
    'Esami ematochimici in visione: profilo glicemico-lipidico (<12 mesi), TT mattutino a digiuno (07:00-10:00, soglia 12 nmol/L su 2 prelievi), LH/FSH/SHBG/PRL, Hct e PSA se TTh',
    'Desiderio di paternità (controindicazione assoluta a TTh) e storia di carcinoma prostatico/mammario o TEV familiare',
    'Piano terapeutico personalizzato, counseling su corretto uso dei PDE5i e calendario di monitoraggio (Hct/TT/PSA)',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Non inventare mai valori numerici (TT, cFT, LH, FSH, PRL, Hct, PSA, LDL, IIEF) né reperti obiettivi (placche, volume testicolare, DRE) non presenti negli appunti.',
    'Sicurezza cardiovascolare e PDE5i (EAU SRH 2026 / IV Princeton Consensus): considera sempre la DE come possibile sentinella di malattia cardiovascolare. Verifica esplicitamente l’assenza di nitrati o riociguat prima di prescrivere PDE5i (controindicazione assoluta); nei pazienti a rischio CV intermedio/indeterminato indica test da sforzo, nell’alto rischio invio cardiologico prima del trattamento della DE. Quando prescrivi PDE5i, includi sempre istruzioni chiare su meccanismo d’azione e modalità d’assunzione (l’uso scorretto è la prima causa di mancata risposta).',
    'Gestione a gradini della DE (EAU SRH 2026): associa sempre modifiche dello stile di vita e controllo dei fattori di rischio. Prima linea: PDE5i; alternative di prima/seconda linea: iniezioni intracavernose (ICI), alprostadil topico/intrauretrale, vacuum erection device, LI-SWT (nella DE vasculogenica lieve o nei poor responders a PDE5i); protesi peniena in caso di fallimento o preferenza informata del paziente. Integra terapia cognitivo-comportamentale/psico-sessuologica (coinvolgendo il partner) quando indicato. Nei pazienti post-prostatectomia/trattamento per Ca prostata avvia precocemente il supporto pro-erettile e informa sulle altre modifiche sessuali possibili (desiderio, orgasmo, aneiaculazione, lunghezza peniena).',
    'Diagnostica dell’Ipogonadismo / LOH (EAU SRH 2026): esegui screening solo nei maschi sintomatici (non usare questionari come screening sistematico). Misura il testosterone totale (TT) al mattino (07:00-10:00) a digiuno; usa la soglia di 12 nmol/L (3.5 ng/mL) e conferma SEMPRE su almeno due prelievi distinti prima di iniziare TTh. Dosaggio di SHBG/cFT quando indicato; LH e FSH per distinguere primario vs secondario; prolattina se calo libido o ipogonadismo secondario. Indica RM ipofisaria nell’ipogonadismo secondario con PRL elevata, sintomi da massa ipofisaria, altri deficit ipofisari o ipogonadismo secondario severo (TT <6 nmol/L).',
    'Terapia con Testosterone (TTh) — Indicazioni, Controindicazioni e Monitoraggio (EAU SRH 2026): NON prescrivere TTh in soggetti eugonadici, NON usarla per dimagrimento/stato cardio-metabolico o vitalità nell’anziano, e NON prescriverla MAI per infertilità maschile o in uomini con desiderio di paternità (nell’ipogonadismo ipogonadotropo con desiderio di fertilità usa gonadotropine). TTh è prima linea nella DE lieve ipogonadica (o in associazione a PDE5i nella DE severa ipogonadica). Preferisci gel di testosterone alle formulazioni depot a lunga durata all’avvio nei pazienti ad alto rischio. Escludi anamnesi familiare di TEV e valuta il rischio CV prima di iniziare; monitora TT ed ematocrito a 3, 6, 12 mesi e poi annualmente (se Hct >54%: aggiustamento/sospensione TTh ed eventuale salasso). Nei sopravvissuti a Ca prostata operato a basso rischio di recidiva, TTh solo dopo almeno 1 anno con PSA <0.01 ng/mL, counseling esplicito sulla limitatezza dei dati a lungo termine e monitoraggio PSA a 3, 6, 12 mesi e poi annuale.',
  ],
};

registerTemplate(visitAndroDeTemplate);

export default visitAndroDeTemplate;
