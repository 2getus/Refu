// src/templates/urology/ipb/visit_stenosi_uretrale.js
// Template dedicato: Visita Urologica — Stenosi Uretrale (standard XWAY per RefU).
// Basato su EAU Guidelines on Urethral Strictures (2026).

import { registerTemplate } from '../../index';

export const visitStenosiUretraleTemplate = {
  id: 'visit_stenosi_uretrale',
  parentModuleId: 'urology_visit',
  specialty: 'urology',
  macroGroup: 'ipb',
  iconId: 'ipb',
  label: 'Visita Urologica — Stenosi Uretrale',
  shortLabel: 'Stenosi uretrale',
  badge: 'EAU Strictures 2026',

  defaultReportTemplate: {
    tecnica:
      'Visita specialistica urologica con raccolta anamnestica, revisione della documentazione clinico-strumentale in visione ed esame obiettivo mirato.',
    reperti:
      'ANAMNESI PATOLOGICA REMOTA\n' +
      '[Eziologia/fattori di rischio: pregressi interventi endourologici/TURP/prostatectomia, cateterismi traumatici, radioterapia pelvica, pregressa chirurgia per ipospadia, lichen sclerosus (BXO), infezioni/uretriti, traumi pelvici (PFUI); numero e tipo di precedenti dilatazioni, uretrotomie (DVIU) o uretroplastiche con anno].\n\n' +
      'ANAMNESI FARMACOLOGICA\n' +
      '[Terapia domiciliare, anticoagulanti/antiaggreganti, eventuali autodilatazioni intermittenti (ISD) o catetere sovrapubico/uretrale a dimora].\n\n' +
      'ANAMNESI UROLOGICA\n' +
      '[Sintomatologia ostruttiva (mitto sottile/bifido/a spruzzo, esitazione, sforzo minzionale, incompleto svuotamento), eventuali episodi di RAU, IVU ricorrenti, ematuria, impatto sulla qualità di vita (PROM se compilato) e valutazione basale della funzione sessuale ed erettile].\n\n' +
      'ESAME OBIETTIVO\n' +
      '[Genitali esterni: ispezione del meato uretrale esterno (eventuale stenosi meatale o segni cutanei di lichen sclerosus/BXO), palpazione dell’uretra peniena/bulbare (eventuale spongiofibrosi palpabile), perineo (cicatrici/fistole), addome (esclusione di globo vescicale); DRE solo se eseguita].\n\n' +
      'ESAMI STRUMENTALI ED EMATOCHIMICI\n' +
      '[Uroflussometria (Qmax in mL/s, morfologia a plateau della curva, volume vuotato) e residuo post-minzionale (RPM in mL); uretrografia retrograda (RUG) e/o cistouretrografia minzionale (VCUG) con sede (anteriore: meato/peniena/bulbare vs posteriore: membranosa/prostatica/collo vescicale/VUAS), lunghezza stimata in cm e grado/calibro (Fr); eventuale uretrocistoscopia, ecouretrografia o RM uretrale in visione; esame urine/urinocoltura].',
    conclusioni:
      'Quadro clinico-strumentale compatibile con stenosi uretrale [anteriore (meatale/peniena/bulbare) / posteriore (VUAS/BMS/BNS/PFUI)] [primaria / recidiva], di lunghezza stimata [cm] e grado [subclinico >16 Fr / basso 11-15 Fr / alto 4-10 Fr / sub-obliterativa / obliterativa], con Qmax [mL/s] e RPM [mL].',
    indicazioni:
      '- Accertamenti di completamento: [uroflussometria con RPM / RUG (associata a VCUG se stenosi sub-obliterativa, posteriore o PFUI) / uretrocistoscopia di supporto / RM uretrale se stenosi posteriore / urinocoltura].\n' +
      '- Programma terapeutico: [astensione se incidentale asintomatica >16 Fr / trattamento endoscopico (DVIU o dilatazione visivamente controllata solo se bulbare primaria singola <2 cm non obliterativa; pallone a rilascio di paclitaxel se bulbare recidiva <3 cm dopo >=2 trattamenti in paziente non candidato/riluttante a uretroplastica) / invio a uretroplastica ricostruttiva (anastomotica o con graft di mucosa orale) con counseling su pervietà, continenza e funzione sessuale].\n' +
      '- Follow-up e sicurezza: [controllo con uroflussometria e PROM (inclusa funzione sessuale) a 3, 12 e 24 mesi post-chirurgia; valutazione anatomica se Qmax <15 mL/s, calo >=10 mL/s rispetto al baseline dei 3 mesi o peggioramento clinico]. Accesso urgente in PS in caso di ritenzione urinaria acuta o febbre.',
  },

  requiredParameters: [
    'Eziologia e storia pregressa (iatrogena/cateterismo, radioterapia, ipospadia, lichen sclerosus, trauma/PFUI; numero e tipo di precedenti DVIU/dilatazioni/uretroplastiche)',
    'Sintomatologia ostruttiva, eventuali PROM validati (sintomi/QoL) e stato basale della funzione sessuale',
    'Esame obiettivo mirato (meato uretrale, segni di lichen sclerosus, palpazione uretra/perineo, esclusione globo vescicale; mai inventare DRE)',
    'Uroflussometria (Qmax, curva, volume vuotato) e residuo post-minzionale (RPM)',
    'Stadiazione anatomica in visione: sede (anteriore vs posteriore), lunghezza (cm), grado/calibro (Fr) da RUG/VCUG, uretrocistoscopia o RM',
    'Strategia terapeutica coerente con EAU 2026, counseling sui rischi (recidiva, incontinenza de novo, DE) e protocollo di follow-up',
  ],

  promptRules: [
    'Restituisci solo testo piano, senza markdown, grassetti o tabelle.',
    'Adotta un registro medico formale, diretto e sintetico, pronto per copia-incolla.',
    'Terminologia EAU Urethral Strictures 2026: evita il termine vago "successo"; usa "pervietà uretrale" o "recidiva di stenosi". Specifica sempre sede (anteriore: meato/peniena/bulbare vs posteriore: VUAS, BMS, BNS, PFUI), lunghezza e grado (subclinica >16 Fr, basso grado 11-15 Fr, alto grado 4-10 Fr, sub-obliterativa 1-3 Fr, obliterativa 0 Fr) se annotati.',
    'Diagnostica EAU 2026: valorizza uroflussometria + RPM come primo step; RUG per definire sede e lunghezza prima di chirurgia ricostruttiva; RUG + VCUG combinate per stenosi sub-obliterative/obliterative, stenosi posteriori e PFUI; RM uretrale come esame ancillare nelle stenosi posteriori; PROM validati (sintomi/QoL e funzione sessuale) nei candidati a chirurgia.',
    'Regole di appropriatezza terapeutica EAU 2026 — Endoscopia: non intervenire su stenosi incidentali asintomatiche >16 Fr; NON proporre DVIU nelle stenosi dell’uretra peniena (scarsa pervietà e rischio di DE) né come trattamento isolato per stenosi lunghe (>2 cm); riservare DVIU/dilatazione visivamente controllata a stenosi bulbari primarie, singole, brevi (<2 cm) e non obliterative; evitare DVIU/dilatazioni ripetute (>2) se il paziente è candidabile a uretroplastica; pallone medicato (paclitaxel) per stenosi bulbari recidive <3 cm dopo almeno 2 trattamenti endoscopici in pazienti non idonei o contrari a uretroplastica.',
    'Regole di appropriatezza EAU 2026 — Uretroplastica e uretra posteriore: nelle stenosi da lichen sclerosus evita cute genitale come graft/flap (preferisci mucosa orale); non eseguire trattamenti endoluminali né posizionare stent nelle stenosi posteriori obliterative (VUAS, BMS, BNS, PFUI); includi il counseling sul rischio di incontinenza urinaria de novo e disfunzione erettile nelle procedure sull’uretra posteriore/irradiata.',
    'Follow-up post-uretroplastica EAU 2026: uroflussometria e PROM (inclusa funzione sessuale); indica valutazione anatomica (uretrocistoscopia o RUG-VCUG) se Qmax <15 mL/s, riduzione di Qmax >=10 mL/s rispetto al baseline dei 3 mesi o peggioramento significativo dei sintomi.',
    'Non inventare mai valori numerici (Qmax, RPM, lunghezza in cm, calibro in Fr) né reperti strumentali/obiettivi non presenti negli appunti.',
  ],
};

registerTemplate(visitStenosiUretraleTemplate);

export default visitStenosiUretraleTemplate;
