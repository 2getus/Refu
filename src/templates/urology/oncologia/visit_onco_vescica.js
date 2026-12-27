// src/templates/urology/oncologia/visit_onco_vescica.js
// Template dedicato: Visita Urologica — Vescica & Alte Vie (Ematuria / NMIBC / MIBC / UTUC) (standard XWAY per RefU).
// Basato su EAU Guidelines on Non-muscle-Invasive Bladder Cancer, Muscle-invasive and Metastatic Bladder Cancer, and UTUC (2026).

import { registerTemplate } from '../../index';

export const visitOncoVescicaTemplate = {
  id: 'visit_onco_vescica',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'oncologia',
  iconId: 'oncologia',
  label: 'Visita Urologica — Vescica / Alte vie',
  shortLabel: 'Vescica / Alte vie',
  badge: 'EAU NMIBC / MIBC / UTUC 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica oncologica (prima valutazione per ematuria/sospetta neoplasia uroteliale, discussione istologica o follow-up NMIBC/MIBC/UTUC), con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E ONCOLOGICA\n' +
      '[Fattori di rischio (abitudine tabagica con pacchetti/anno, esposizione professionale ad amine aromatiche/solventi, pregressa radioterapia pelvica, familiarità/sindrome di Lynch se sospetto UTUC); storia uroteliale pregressa: data e numero di TURB/re-TURB, istologia completa (pTa/pT1/CIS/pT2+, grado WHO 2004/2022 LG/HG o WHO 1973, presenza di muscolo detrusore nel campione, sottotipi istologici/invasione linfovascolare), instillazioni endovescicali eseguite (chemioterapia immediata/adiuvante, BCG induzione e mantenimento, tollerabilità/eventuale BCG-unresponsive), pregressa chirurgia delle alte vie (RNU o trattamento conservativo kidney-sparing) o cistectomia/terapia trimodale; comorbidità, creatinina/eGFR e idoneità a cisplatino se pertinente].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia anticoagulante/antiaggregante (specificare in vista di cistoscopia/TURB/URS), terapia domiciliare, allergie farmacologiche o a mezzo di contrasto iodato].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Macroematuria (monosintomatica vs con coaguli/disuria, esordio e durata) o microematuria, LUTS irritativi persistenti (sospetto CIS), dolore lombare/colica (sospetto coinvolgimento alte vie), stato funzionale/continenza e gestione eventuale derivazione urinaria].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Condizioni generali/performance status, addome, logge renali (manovra di Giordano), assenza/presenza di globo vescicale; esplorazione bimanuale/DRE solo se eseguita].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Esame urine/urinocoltura; citologia urinaria su urine fresche (refertata secondo The Paris System 2a ed. se disponibile); creatinina/eGFR ed emocromo; uretrocistoscopia in visione (data, sede, numero, dimensioni in cm, aspetto papillare/solido/piatto, NBI/PDD se eseguita); imaging in visione con data: ecografia apparato urinario, Uro-TC con mdc (valutazione alte vie, difetti di riempimento, idronefrosi, stadiazione linfonodale), RM vescicale multiparametrica (VI-RADS se presente), TC torace-addome-pelvi di stadiazione].',
    conclusioni:
      '[Sintesi clinico-oncologica integrata: ematuria/sospetta neoformazione uroteliale [vescicale / delle alte vie] da definire, oppure carcinoma uroteliale [NMIBC (classe di rischio EAU: basso / intermedio / alto / altissimo) / MIBC (cTNM/pTNM) / UTUC (basso / alto rischio)] in [programmazione chirurgica / terapia endovescicale / follow-up libero da recidiva / sospetta recidiva]].',
    indicazioni:
      '- Accertamenti / Stadiazione: [uretrocistoscopia diagnostica / citologia urinaria su urine fresche (Paris System) / Uro-TC con mdc (obbligatoria per studio alte vie in sospetto UTUC o tumori vescicali ad alto rischio/trigono/multipli) / TC torace-addome-pelvi per stadiazione MIBC / URS diagnostica se trattamento conservativo UTUC].\n' +
      '- Programma terapeutico: [TURB completa con campionamento del muscolo detrusore (e singola instillazione precoce post-TURB se basso/intermedio rischio selezionato) / re-TURB a 2-6 settimane (se resezione incompleta, assenza di muscolo detrusore in pTa HG/pT1 o in tutti i pT1) / schema instillazioni endovescicali (chemioterapia o BCG induzione + mantenimento) / discussione multidisciplinare (GOM) per MIBC (chemioterapia neoadiuvante a base di cisplatino + cistectomia radicale vs terapia trimodale) o UTUC (kidney-sparing vs RNU)].\n' +
      '- Follow-up e sicurezza: [cistoscopia di controllo (prima a 3 mesi in tutti i NMIBC, poi secondo classe di rischio EAU) + citologia/Uro-TC secondo rischio; astensione assoluta dal fumo]. Accesso urgente in PS in caso di macroematuria franca con coaguli, ritenzione urinaria acuta o febbre.',
  },

  requiredParameters: [
    'Scenario clinico esatto (ematuria/sospetto iniziale, discussione istologica post-TURB, terapia endovescicale/BCG, follow-up NMIBC, MIBC o UTUC)',
    'Fattori di rischio (fumo, esposizioni professionali, radioterapia, sospetta sindrome di Lynch in UTUC) e terapia antitrombotica/allergia a mdc',
    'Storia istologica e chirurgica completa se nota (pT, grado, CIS, presenza di muscolo detrusore, sottotipi istologici/LVI, numero e date di TURB/re-TURB, cicli BCG/chemioterapia)',
    'Esami in visione con date: citologia urinaria (Paris System), cistoscopia (numero, sede, dimensioni, aspetto), imaging (ecografia, Uro-TC, RM/VI-RADS, TC stadiazione) e funzione renale (creatinina/eGFR)',
    'Stratificazione del rischio EAU (NMIBC: basso/intermedio/alto/altissimo; UTUC: basso/alto rischio) o stadio MIBC',
    'Piano diagnostico-terapeutico, tempistiche esatte di follow-up (prima cistoscopia a 3 mesi nei NMIBC) e red flags',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Terminologia obbligatoria EAU 2026: NON usare MAI il termine "superficiale" per il carcinoma vescicale; usa sempre "carcinoma vescicale non muscolo-invasivo (NMIBC)" vs "muscolo-invasivo (MIBC)" e "carcinoma uroteliale delle alte vie escretrici (UTUC)".',
    'Non inventare mai valori numerici, stadi pT, gradi, risultati citologici o referti di cistoscopia/imaging non presenti negli appunti; non riclassificare autonomamente imaging esterno (es. VI-RADS o Bosniak).',
    'Diagnostica EAU 2026: valorizza uretrocistoscopia e citologia urinaria su urine fresche (secondo The Paris System) nell’ematuria e nel sospetto uroteliale; nel sospetto UTUC la Uro-TC con mdc è l’imaging di massima accuratezza diagnostica, associata a uretrocistoscopia (per escludere tumore vescicale sincrono) e citologia urinaria; URS diagnostica se si valuta gestione conservativa (kidney-sparing).',
    'NMIBC — Qualità della TURB e re-TURB (EAU 2026): verifica e riporta sempre la presenza di muscolo detrusore nel campione istologico; indica re-TURB entro 2-6 settimane in caso di resezione incompleta, assenza di muscolo detrusore nel preparato (eccetto pTa LG/G1 o CIS primario isolato) e in tutti i tumori pT1.',
    'NMIBC — Stratificazione del rischio e gestione (EAU 2026): stratifica secondo i gruppi di rischio EAU (basso, intermedio, alto, altissimo; calcolatore EAU NMIBC). Basso rischio: singola instillazione post-TURB se indicata + follow-up; Intermedio: chemioterapia endovescicale o BCG (1 anno); Alto rischio: BCG induzione + mantenimento (1-3 anni); Altissimo rischio o BCG-unresponsive: discussione multidisciplinare per cistectomia radicale precoce o alternative.',
    'NMIBC — Follow-up EAU 2026: prima cistoscopia a 3 mesi in tutti i pazienti; se negativa, nel basso rischio controllo a 12 mesi e poi annuale fino a 5 anni; nell’alto/altissimo rischio cistoscopia + citologia ogni 3 mesi per 2 anni, poi ogni 6 mesi fino a 5 anni e quindi annuale, con studio periodico delle alte vie (Uro-TC).',
    'MIBC e UTUC (EAU 2026): nei MIBC valorizza stadiazione completa con TC torace-addome-pelvi, valutazione della funzione renale/idoneità al cisplatino per eventuale chemioterapia neoadiuvante e discussione multidisciplinare (cistectomia radicale vs terapia trimodale bladder-sparing in pazienti selezionati). Negli UTUC distingui basso rischio (candidabile a kidney-sparing con follow-up stretto mediante Uro-TC e URS) da alto rischio (nefroureterectomia radicale RNU +/- chemioterapia perioperatoria).',
    'Inserisci sempre il counseling sulla cessazione del fumo di sigaretta nei fumatori e i criteri di accesso urgente in PS (macroematuria con coaguli, RAU, febbre).',
  ],
};

registerTemplate(visitOncoVescicaTemplate);

export default visitOncoVescicaTemplate;
