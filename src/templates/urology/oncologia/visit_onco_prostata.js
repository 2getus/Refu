// src/templates/urology/oncologia/visit_onco_prostata.js
// Template dedicato: Visita Urologica — Prostata / PSA / Prima Valutazione & Follow-up Oncologico (standard XWAY per RefU).
// Basato su EAU-EANM-ESTRO-ESUR-ISUP-SIOG Guidelines on Prostate Cancer (2026).

import { registerTemplate } from '../../index';

export const visitOncoProstataTemplate = {
  id: 'visit_onco_prostata',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'oncologia',
  iconId: 'oncologia',
  label: 'Visita Urologica — Prostata / PSA',
  shortLabel: 'Prostata / PSA',
  badge: 'EAU PCa 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica oncologica (valutazione PSA / prima diagnosi / sorveglianza attiva / follow-up), con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E ONCOLOGICA\n' +
      '[Età, aspettativa di vita / performance status (eventuale screening geriatrico G8 se >70 anni), comorbidità, familiarità per carcinoma prostatico (<60 anni), carcinoma mammario/ovarico o mutazioni germinali (BRCA2), pregresse biopsie prostatiche (data, numero prelievi positivi, ISUP/Gleason, eventuale pattern cribriforme/intraduttale), pregressi trattamenti con intento curativo (RP con pTNM/margini/ISUP o RT con dose/anno) o terapie sistemiche/ADT].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia ormonale/ADT/ARPI, 5-ARI (segnalando impatto sul PSA), alfa-litici, terapia protettiva ossea, anticoagulanti/antiaggreganti e terapia domiciliare].\n\n' +
      'ANAMNESI UROLOGICA E FUNZIONALE\n' +
      '[Quesito della visita (PSA elevato, discussione istologica, sorveglianza attiva, follow-up post-RP/RT, follow-up in ADT), LUTS, continenza urinaria, funzione sessuale/erettile, eventuali sintomi ossei o neurologici nei pazienti M1/M1b].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Condizioni generali; esplorazione rettale (DRE) SOLO se eseguita: stadio clinico cT basato esclusivamente su DRE, consistenza, noduli, mobilità/estensione extracapsulare].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[PSA totale con data, trend storico, eventuale PSAD (ng/mL/cc) e PSA-DT; testosterone totale (se in ADT o sospetta progressione), creatinina/eGFR, funzionalità epatica, emocromo/Hb, fosfatasi alcalina, profilo lipidico, HbA1c e MOC/BMD se in ADT a lungo termine; referti in visione con data: RM multiparametrica prostata (volume, PI-RADS v2.1, eventuale PRECISE in sorveglianza attiva), TC/scintigrafia ossea o PET/TC PSMA].',
    conclusioni:
      '[Sintesi clinico-oncologica integrata: sospetto clinico-biochimico (PSA/PSAD/PI-RADS) oppure diagnosi di carcinoma prostatico [stadio cT/pTNM, ISUP GG, classe di rischio EAU] in [sorveglianza attiva / follow-up libero da ripresa biochimica / ripresa biochimica (BCR) / terapia ormonale (M0/M1/CRPC)]].',
    indicazioni:
      '- Accertamenti / Diagnostica: [ripetizione PSA se 3-10 ng/mL in paziente asintomatico / RM multiparametrica pre-bioptica / biopsia prostatica transperineale mirata + perilesionale (o omissione biopsia e monitoraggio PSA se PI-RADS <=2 con PSAD <0.20 o PI-RADS 3 con PSAD <0.10 e assenza di familiarità) / stadiazione o PET/TC PSMA se modifica la condotta / consulenza genetica per test germinale se indicata].\n' +
      '- Programma terapeutico / Gestione: [attesa vigile se aspettativa di vita <10 anni / sorveglianza attiva / discussione multidisciplinare e counseling su chirurgia vs radioterapia vs terapia di salvataggio precoce (SRT) / gestione ADT con monitoraggio metabolico e protezione ossea].\n' +
      '- Follow-up e sicurezza: [intervallo di controllo PSA/visita/imaging secondo scenario clinico; nei pazienti M1b informativa sui segni di allarme per compressione midollare].',
  },

  requiredParameters: [
    'Scenario clinico esatto (valutazione PSA elevato, prima diagnosi bioptica, sorveglianza attiva, follow-up post-RP/RT, BCR, terapia ormonale M0/M1/CRPC)',
    'Anamnesi oncologica e familiare (familiarità PCa <60 anni o BRCA, aspettativa di vita/comorbidità, istologia con ISUP GG e presenza/assenza di pattern cribriforme/intraduttale)',
    'PSA totale con data, andamento storico, eventuale PSA density (PSAD) o PSA doubling time (PSA-DT); testosterone se in ADT o sospetta progressione',
    'Esame obiettivo effettivamente eseguito (stadiazione clinica cT basata SOLO su DRE; non inventare mai la DRE se non eseguita)',
    'Referti di imaging in visione con date (RM prostata con PI-RADS/PRECISE, TC, scintigrafia ossea, PET/TC PSMA) senza riclassificarli autonomamente',
    'Classe di rischio EAU (se applicabile), piano diagnostico-terapeutico, counseling condiviso e tempistiche di follow-up',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Non inventare mai valori numerici (PSA, PSAD, PSA-DT, testosterone, volume prostatico, ISUP, PI-RADS) né dare per eseguita o normale la DRE se non annotata; non riclassificare autonomamente imaging esterno.',
    'Stadiazione e Grading EAU 2026: usa classificazione TNM e sistema ISUP 2019 (Grade Group 1-5). Lo stadio clinico (cT) si basa ESCLUSIVAMENTE sull’esplorazione rettale (DRE); eventuali informazioni aggiuntive da imaging o istologia vanno riportate separatamente.',
    'Classi di rischio EAU 2026 (malattia localizzata/localmente avanzata): Basso rischio (ISUP GG 1, PSA <10, cT1-2); Intermedio favorevole (ISUP GG 2 + PSA <10 + cT1-2, oppure ISUP GG 1 + PSA 10-20 + cT1-2); Intermedio sfavorevole (ISUP GG 2 + PSA 10-20 + cT1-2, oppure ISUP GG 3 + cT1-2); Alto rischio localizzato (ISUP GG 4-5 o PSA >20); Alto rischio localmente avanzato (cT3-4 e/o cN+, qualsiasi ISUP e PSA).',
    'Percorso diagnostico PSA/RM/Biopsia EAU 2026: in maschi asintomatici con PSA 3-10 ng/mL ripeti il PSA prima di ulteriori accertamenti; non usare la RM come test di screening iniziale; esegui la RM prima della biopsia nei sospetti organo-confinati. Se PI-RADS >=4: biopsia mirata + campionamento perilesionale; se PI-RADS <=2 con basso sospetto clinico (PSAD <0.20 e nessuna familiarità): ometti biopsia e monitora PSA; se PI-RADS 3 con sospetto molto basso (PSAD <0.10 e nessuna familiarità): ometti biopsia e monitora PSA, altrimenti valuta mirata + perilesionale. Privilegia l’approccio transperineale (omettendo profilassi antibiotica se assenza di fattori di rischio; mai fluorochinoloni per biopsia prostatica).',
    'Test genetici germinali (previo counseling genetico): valuta nei pazienti con più familiari con PCa <60 anni o decesso per PCa <60 anni, familiarità per mutazioni germinali ad alto rischio / tumori multipli nello stesso ramo familiare, o mutazioni BRCA su test somatico.',
    'Sorveglianza Attiva (AS) vs Watchful Waiting (WW) EAU 2026: WW nei pazienti asintomatici con aspettativa di vita <10 anni; AS come standard nel basso rischio (aspettativa >10 anni) e in selezionati intermedi favorevoli (ISUP GG 2 con <10% pattern 4, PSA <10, <=cT2a, <=3 frustoli positivi e <=50% per frustolo), ESCLUDENDO istologia cribriforme/intraduttale e ISUP GG >=3. Protocollo AS: PSA almeno ogni 6 mesi, DRE almeno annuale, biopsia ripetuta +/- RM ogni 2-3 anni (possibile omettere la biopsia in basso rischio con RM stabile PRECISE <=3 e PSAD stabile <0.15; RM + biopsia se PSA-DT <3 anni; cambio di trattamento guidato da progressione bioptica).',
    'Follow-up post-curativo e BCR EAU 2026: nei pazienti asintomatici segui con anamnesi mirata e PSA; esegui imaging alla ripresa solo se modifica la condotta (PET/TC PSMA nel PSA persistente/in salita post-RP). Nella BCR post-RP (2 rialzi consecutivi del PSA) proponi radioterapia di salvataggio precoce (SRT >=64 Gy, senza attendere una soglia fissa di PSA) +/- terapia ormonale, oppure monitoraggio nei casi a basso rischio BCR EAU.',
    'Follow-up in ADT EAU 2026: controlli almeno ogni 6 mesi in M0 (anamnesi, PSA, funzione epatica e renale) e ogni 3-6 mesi in M1 (con imaging regolare). Nella ADT a lungo termine monitora testosterone (CRPC definito da testosterone <50 ng/dL o <1.7 nmol/L), Hb, creatinina, fosfatasi alcalina, lipidi, HbA1c e MOC/BMD iniziale (terapia antiriassorbitiva se T-score <-2.5, fattori di rischio di frattura o perdita ossea >5%/anno); nei pazienti M1b informa sui segni di compressione midollare.',
  ],
};

registerTemplate(visitOncoProstataTemplate);

export default visitOncoProstataTemplate;
