// src/templates/urology/oncologia/visit_onco_rene.js
// Template dedicato: Visita Urologica — Neoformazione Renale / RCC (Prima Valutazione, Stadiazione & Follow-up) (standard XWAY per RefU).
// Basato su EAU Guidelines on Renal Cell Carcinoma (2026).

import { registerTemplate } from '../../index';

export const visitOncoReneTemplate = {
  id: 'visit_onco_rene',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'oncologia',
  iconId: 'oncologia',
  label: 'Visita Urologica — Neoformazione Renale',
  shortLabel: 'Neoformazione renale',
  badge: 'EAU RCC 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica oncologica (prima valutazione di neoformazione renale, programmazione terapeutica o follow-up post-chirurgico/ablativo), con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA E ONCOLOGICA\n' +
      '[Età, fattori di rischio (fumo, obesità, ipertensione), familiarità per RCC o sospette sindromi ereditarie (esordio <46 anni, tumori bilaterali/multifocali, VHL), stato renale (monorene, insufficienza renale cronica, comorbidità cardiovascolari/metaboliche), performance status / eventuale fragilità geriatrica; se follow-up: data e tipo di intervento (nefrectomia parziale vs radicale, ablazione, sorveglianza), istologia completa (ccRCC / pRCC / chRCC / oncocitoma / AML), pTNM, grado WHO/ISUP 2017, margini chirurgici, necrosi/differenziazione sarcomatoide, eventuale terapia adiuvante (pembrolizumab) o sistemica].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Anticoagulanti/antiaggreganti, farmaci nefrotossici/antipertensivi, eventuale terapia oncologica sistemica/immunoterapia, allergie farmacologiche o a mezzo di contrasto].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Reperto incidentale asintomatico vs sintomatico (dolore al fianco, macroematuria, massa palpabile, calo ponderale/sindromi paraneoplastiche, sintomi sospetti per secondarismi ossei o polmonari)].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Condizioni generali, pressione arteriosa se rilevata, addome (trattabilità, eventuali masse palpabili), logge renali, eventuali edemi declivi o varicocele acuto].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Funzione renale (creatinina, eGFR), emocromo/Hb, calcemia, fosfatasi alcalina, LDH, funzionalità epatica; referti di imaging in visione con data: ecografia/CEUS, TC torace-addome multifasica con mdc (lato, sede, dimensioni in cm, stadio cTNM, eventuale Bosniak III/IV o score nefrometrico se già riportati nel referto, trombo venoso renale/cavale, linfonodi, surreni, rene controlaterale), eventuale RM addome (per trombo venoso, lesioni indeterminate o risparmio radiologico/mdc), eventuale TC/RM encefalo se malattia metastatica, eventuale biopsia renale percutanea].',
    conclusioni:
      '[Sintesi clinico-oncologica integrata: neoformazione renale [destra/sinistra] [solida / cistica Bosniak III-IV / AML / oncocitoma] di [dimensioni cm] ([cT1a/cT1b/cT2/cT3+]), in paziente con eGFR [mL/min], oppure follow-up post-[PN/RN/ablazione] per [istotipo, pTNM, grado WHO/ISUP, classe di rischio Leibovich/VENUSS/UISS] [libero da recidiva / con sospetta ripresa]].',
    indicazioni:
      '- Accertamenti / Stadiazione: [TC addome multifasica con mdc (+ TC torace, omettibile nelle cT1a incidentali) / RM o CEUS se lesione indeterminata o per studio trombo venoso / biopsia renale percutanea core coassiale prima di terapia ablativa, sistemica o in selezionati candidati a sorveglianza attiva (evitando biopsia su lesioni cistiche prive di componente solida significativa) / test genetico germinale se età <46 anni, familiarità o tumori bilaterali/multipli].\n' +
      '- Programma terapeutico: [nefrectomia parziale (PN) come scelta preferenziale per cT1 ove tecnicamente fattibile / nefrectomia radicale (RN) per T2 o masse non trattabili con PN / sorveglianza attiva (AS) o attesa vigile (WW) o termoablazione in pazienti selezionati anziani/comorbidi o con oncocitoma biopticamente confermato / discussione multidisciplinare (GOM) per cT3-4, trombo cavale, malattia localmente avanzata non resecabile o valutazione di pembrolizumab adiuvante (entro 12-16 settimane post-chirurgia nei ccRCC a rischio intermedio-alto/alto/M1 NED secondo Keynote-564)].\n' +
      '- Follow-up oncologico e funzionale: [controllo con TC (o RM nei pazienti giovani) secondo profilo di rischio (Leibovich per ccRCC, VENUSS per pRCC, UISS per non-ccRCC); intensificare in caso di margini microscopici positivi (soprattutto pT3a) senza re-resezione/RN di routine; monitoraggio funzionale renale e cardiovascolare, con consulenza nefrologica se IRC preesistente, nuovo eGFR <45 mL/min o comorbidità nefrolesive].',
  },

  requiredParameters: [
    'Scenario clinico (prima valutazione massa renale, discussione istologica post-chirurgica, sorveglianza attiva, follow-up localizzato o malattia localmente avanzata/metastatica)',
    'Fattori di rischio, familiarità/età <46 anni o lesioni bilaterali/multifocali (sospetto RCC ereditario/VHL) e fragilità/aspettativa di vita',
    'Funzione renale basale (creatinina, eGFR), stato del rene controlaterale e terapia antitrombotica/allergia a mdc',
    'Imaging in visione con data: lato, sede, dimensioni (cm), stadio cTNM, eventuale Bosniak III/IV o trombo venoso (riportando solo ciò che è già nel referto senza riclassificare autonomamente)',
    'Se post-operatorio: istotipo (ccRCC, pRCC, chRCC), pTNM, grado WHO/ISUP 2017, margini chirurgici, necrosi/sarcomatoide e modello di rischio (Leibovich / VENUSS / UISS)',
    'Decisione terapeutica (PN vs RN vs AS/WW vs ablazione vs MDT/adiuvante) e piano di follow-up oncologico e nefrologico',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Non inventare mai valori numerici (cm, eGFR, score Leibovich/VENUSS, Bosniak, R.E.N.A.L.) né riclassificare autonomamente imaging radiologico esterno: riporta esclusivamente i dati già presenti nei referti in visione.',
    'Stadiazione e Diagnostica EAU RCC 2026: usa TNM 2017 (T1a <=4 cm, T1b >4-7 cm, T2a >7-10 cm, T2b >10 cm, T3 estensione venosa/perirenale) e grading WHO/ISUP 2017 (non usare Fuhrman). Usa TC multifasica con mdc addome e torace per diagnosi e stadiazione (puoi omettere la TC torace nelle cT1a incidentali per basso rischio di metastasi polmonari); usa RM per valutare meglio il trombo venoso, evitare mdc iodato o ridurre radiazioni; usa RM o CEUS per caratterizzare piccole masse o lesioni indeterminate alla TC. NON richiedere di routine scintigrafia ossea o FDG-PET per la stadiazione primaria; considera TC/RM encefalo nei pazienti metastatici candidati a terapia sistemica o nefrectomia citoriduttiva.',
    'Biopsia renale EAU 2026: esegui biopsia percutanea (core biopsy con tecnica coassiale, NON FNA) prima di terapia ablativa o sistemica in assenza di istologia e in pazienti selezionati candidati a sorveglianza attiva; NON eseguire biopsia di masse cistiche salvo presenza di componente solida significativa visibile all’imaging; non indicata nei pazienti fragili candidabili solo a gestione conservativa.',
    'Altre masse renali EAU 2026: gestisci le cisti Bosniak IV come RCC localizzato e le Bosniak III come RCC localizzato oppure sorveglianza attiva; offri sorveglianza attiva come alternativa valida negli oncocitomi biopticamente confermati; tratta gli angiomiolipomi (AML) con embolizzazione selettiva o chirurgia nephron-sparing se voluminosi, in donne in età fertile, con accesso inadeguato alle cure d’urgenza o con dolore persistente/sanguinamenti.',
    'Chirurgia e Alternative EAU 2026: privilegia sempre la nefrectomia parziale (PN) nei tumori T1 ove fattibile (NON eseguire RN mininvasiva se una PN è fattibile con qualsiasi approccio, incluso open); RN laparoscopica/robotica per T2 o masse non trattabili con PN. Non eseguire surrenectomia di routine se surrene normale; rimuovi linfonodi clinicamente ingranditi (cN+) per stadiazione e rimuovi tumore + trombo venoso nei non metastatici. NON eseguire re-resezione o RN nei margini chirurgici microscopici positivi, ma intensifica il follow-up (specie se pT3a). Distingui sorveglianza attiva (AS, con monitoraggio e possibile trattamento differito) da watchful waiting (WW, pazienti con comorbidità proibitive).',
    'Terapia adiuvante e Sindromi ereditarie EAU 2026: non usare terapia neoadiuvante fuori da trial; valuta pembrolizumab adiuvante (entro 12-16 settimane post-nefrectomia, previa ristadiazione) nei ccRCC a rischio intermedio-alto (pT2 G4/sarcomatoide N0 M0; pT3 qualsiasi G N0 M0), alto (pT4 o N+ M0) o M1 NED entro 1 anno (non sunitinib adiuvante). Sospetta RCC ereditario e proponi test germinale se età <46 anni, familiarità o tumori bilaterali/multipli (in VHL sorveglianza fino a 3 cm).',
    'Follow-up oncologico e funzionale EAU 2026: stratifica il rischio di recidiva con Leibovich 2003 (ccRCC), VENUSS (pRCC) o UISS (non-ccRCC); valuta RM in alternativa alla TC nei pazienti giovani. Includi sempre il follow-up funzionale renale/cardiovascolare e indica consulenza nefrologica in caso di IRC preesistente, nuovo eGFR <45 mL/min o comorbidità a rischio renale.',
  ],
};

registerTemplate(visitOncoReneTemplate);

export default visitOncoReneTemplate;
