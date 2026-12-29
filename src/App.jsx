import React, { useState, useMemo, useEffect } from 'react';
import { RefuLogo } from './components/RefuLogo';
import { ClinicalTextImporter } from './components/ClinicalTextImporter';
import { ProstateBiopsyPanel } from './components/ProstateBiopsyPanel';
import { VisitAreaIcon } from './components/VisitAreaIcon';
import {
  BladderMapSvg,
  getBladderZoneById,
} from './components/BladderMapSvg';
import {
  REF_U_MODULES,
  resolveModuleFromUpoint,
} from './engine/moduleRegistry';
import { getTemplatesByMacroGroup } from './templates/index';
import {
  refineReportWithAI,
  buildClinicalFallbackReport,
} from './engine/aiRefine';
import { printRefuReportA4 } from './engine/printRefuA4';

const VISIT_MACRO_GROUPS = [
  { id: 'ipb', iconId: 'ipb', label: 'IPB / LUTS / Prostatite / Stenosi' },
  { id: 'calcolosi', iconId: 'calcolosi', label: 'Calcolosi urinaria' },
  { id: 'oncologia', iconId: 'oncologia', label: 'Oncologia urologica' },
  { id: 'incontinenza', iconId: 'incontinenza', label: 'Incontinenza / IVU' },
  { id: 'andrologia', iconId: 'andrologia', label: 'Andrologia' },
];

function readUpointParams() {
  if (typeof window === 'undefined') {
    return {
      appointmentId: '',
      moduleId: '',
      patient: '',
      dob: '',
      clinic: '',
      room: '',
      anamnesis: '',
      returnUrl: '',
      followupDate: '',
      followupTime: '',
      followupClinic: '',
    };
  }
  const sp = new URLSearchParams(window.location.search);
  return {
    appointmentId: sp.get('appointment_id') || '',
    moduleId: sp.get('module') || '',
    patient: sp.get('patient') || '',
    dob: sp.get('dob') || '',
    clinic: sp.get('clinic') || '',
    room: sp.get('room') || '',
    anamnesis: sp.get('anamnesis') || '',
    returnUrl: sp.get('return_url') || '',
    followupDate: sp.get('followup_date') || '',
    followupTime: sp.get('followup_time') || '',
    followupClinic: sp.get('followup_clinic') || '',
  };
}

function formatDateITLocal(iso) {
  if (!iso || !iso.includes('-')) return iso;
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function getSafeDefaults(mod) {
  const rd = mod?.regularDefaults || {};
  const tpl = mod?.defaultReportTemplate || {};
  return {
    urethra: rd.urethra || 'pervia, mucosa regolare; assenza di stenosi.',
    prostaticUrethra: rd.prostaticUrethra || 'normoconformata, priva di lesioni mucose.',
    bladderNotes:
      rd.bladderNotes ||
      [tpl.tecnica, tpl.reperti].filter(Boolean).join('\n\n') ||
      'Capacità e distensibilità nella norma.',
    orificesNotes:
      rd.orificesNotes ||
      'Osti ureterali in sede ortotopica, di aspetto normale ed eiaculazione limpida bilateralmente.',
    conclusions: rd.conclusions || tpl.conclusioni || 'Esame nei limiti della norma.',
    indications: rd.indications || tpl.indicazioni || '',
  };
}

export default function App() {
  const initialParams = useMemo(() => readUpointParams(), []);
  const initialModule = useMemo(
    () =>
      resolveModuleFromUpoint({
        moduleId: initialParams.moduleId,
        clinicName: initialParams.clinic,
        roomName: initialParams.room,
      }),
    [initialParams]
  );

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('upoint_theme');
      return saved === 'day' ? 'day' : 'blackboard';
    } catch {
      return 'blackboard';
    }
  });

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('upoint_theme', theme);
    } catch {
      // ignora
    }
  }, [theme]);

  const [activeModuleId, setActiveModuleId] = useState(initialModule.id);
  const [activeVisitMacro, setActiveVisitMacro] = useState(
    initialModule.macroGroup || 'ipb'
  );
  const [pendingVisitNotice, setPendingVisitNotice] = useState('');

  const activeModule =
    REF_U_MODULES[activeModuleId] ||
    REF_U_MODULES.urology_visit ||
    REF_U_MODULES.cystoscopy;

  // Moduli visibili nella topbar (esclude i 15 sottomoduli di visita che hanno parentModuleId)
  const topLevelModules = useMemo(
    () => Object.values(REF_U_MODULES).filter((m) => !m.parentModuleId),
    []
  );

  const isInVisitArea =
    activeModule.id === 'urology_visit' ||
    activeModule.parentModuleId === 'urology_visit';

  const currentMacroTemplates = useMemo(
    () => (isInVisitArea ? getTemplatesByMacroGroup(activeVisitMacro, 'urology') : []),
    [isInVisitArea, activeVisitMacro]
  );

  const panelType = activeModule.interactivePanel || null;
  const hasBladderPanel = panelType === 'bladder_map';
  const hasProstatePanel = panelType === 'prostate_biopsy';
  const activeTemplateName =
    activeModule.shortLabel || activeModule.label || activeModule.title || 'Modulo';

  const initialDefs = useMemo(() => getSafeDefaults(activeModule), [activeModule]);

  const [patientName, setPatientName] = useState(initialParams.patient);
  const [patientDob, setPatientDob] = useState(initialParams.dob);
  const [anamnesis, setAnamnesis] = useState(initialParams.anamnesis);
  const [mode, setMode] = useState('regular');

  const [urethra, setUrethra] = useState(initialDefs.urethra);
  const [prostaticUrethra, setProstaticUrethra] = useState(initialDefs.prostaticUrethra);
  const [bladderNotes, setBladderNotes] = useState(initialDefs.bladderNotes);
  const [selectedZoneId, setSelectedZoneId] = useState('parete_laterale_dx');

  const [lesions, setLesions] = useState([]);
  const [cisAreas, setCisAreas] = useState([]);

  const [orificesAltered, setOrificesAltered] = useState(false);
  const [rightOrificeAltered, setRightOrificeAltered] = useState(false);
  const [leftOrificeAltered, setLeftOrificeAltered] = useState(false);
  const [orificesNotes, setOrificesNotes] = useState(initialDefs.orificesNotes);

  const [conclusions, setConclusions] = useState(initialDefs.conclusions);
  const [indications, setIndications] = useState(initialDefs.indications);

  const [refined, setRefined] = useState(null);
  const [processingReport, setProcessingReport] = useState(false);

  // Sincronizza la macro-area se activeModule cambia (es. da Upoint o da bozza salvata)
  useEffect(() => {
    if (activeModule?.macroGroup) {
      setActiveVisitMacro(activeModule.macroGroup);
    }
  }, [activeModule]);

  useEffect(() => {
    if (!initialParams.followupDate) return;

    try {
      const raw = localStorage.getItem('refu_pending_draft');
      let baseInd = indications || '';

      if (raw) {
        const d = JSON.parse(raw);
        if (d.activeModuleId) setActiveModuleId(d.activeModuleId);
        if (d.patientName) setPatientName(d.patientName);
        if (d.patientDob) setPatientDob(d.patientDob);
        if (d.anamnesis !== undefined) setAnamnesis(d.anamnesis);
        if (d.mode) setMode(d.mode);
        if (d.urethra !== undefined) setUrethra(d.urethra);
        if (d.prostaticUrethra !== undefined) setProstaticUrethra(d.prostaticUrethra);
        if (d.bladderNotes !== undefined) setBladderNotes(d.bladderNotes);
        if (Array.isArray(d.lesions)) setLesions(d.lesions);
        if (Array.isArray(d.cisAreas)) setCisAreas(d.cisAreas);
        if (d.orificesAltered !== undefined) setOrificesAltered(d.orificesAltered);
        if (d.rightOrificeAltered !== undefined) setRightOrificeAltered(d.rightOrificeAltered);
        if (d.leftOrificeAltered !== undefined) setLeftOrificeAltered(d.leftOrificeAltered);
        if (d.orificesNotes !== undefined) setOrificesNotes(d.orificesNotes);
        if (d.conclusions !== undefined) setConclusions(d.conclusions);
        baseInd = d.indications || '';
        localStorage.removeItem('refu_pending_draft');
      }

      const dateIT = formatDateITLocal(initialParams.followupDate);
      const timeTxt = initialParams.followupTime
        ? ` alle ore ${initialParams.followupTime.slice(0, 5)}`
        : '';
      const placeTxt = initialParams.followupClinic
        ? ` presso ${initialParams.followupClinic}`
        : '';
      const followupLine = `Programmato controllo di follow-up in data ${dateIT}${timeTxt}${placeTxt}.`;

      if (!baseInd.includes(dateIT)) {
        setIndications(baseInd ? `${baseInd}\n${followupLine}` : followupLine);
      } else {
        setIndications(baseInd);
      }
      setRefined(null);
    } catch {
      // ignora
    }
  }, [initialParams]);

  useEffect(() => {
    setPendingVisitNotice('');
    if (initialParams.followupDate) return;

    const defs = getSafeDefaults(activeModule);
    if (hasBladderPanel && mode === 'regular') {
      setUrethra(defs.urethra);
      setProstaticUrethra(defs.prostaticUrethra);
      setBladderNotes(defs.bladderNotes);
      setOrificesNotes(defs.orificesNotes);
      setConclusions(defs.conclusions);
      setIndications(defs.indications);
    } else if (!hasBladderPanel) {
      setMode('regular');
      setUrethra('');
      setProstaticUrethra('');
      setBladderNotes(defs.bladderNotes);
      setOrificesNotes('');
      setOrificesAltered(false);
      setRightOrificeAltered(false);
      setLeftOrificeAltered(false);
      setLesions([]);
      setCisAreas([]);
      setConclusions(defs.conclusions);
      setIndications(defs.indications);
    }
    setRefined(null);
  }, [activeModuleId]);

  const handleSelectVisitMacro = (macro) => {
    setActiveVisitMacro(macro.id);
    const list = getTemplatesByMacroGroup(macro.id, 'urology');
    if (list.length > 0) {
      setPendingVisitNotice('');
      setActiveModuleId(list[0].id);
    } else {
      setPendingVisitNotice(
        `Nessun template registrato per la macro-area "${macro.label}".`
      );
    }
  };

  const handleSelectVisitTemplate = (tpl) => {
    if (REF_U_MODULES[tpl.id]) {
      setPendingVisitNotice('');
      setActiveModuleId(tpl.id);
    } else {
      setPendingVisitNotice(
        `Template "${tpl.label}" (${tpl.id}) non registrato in moduleRegistry.js.`
      );
    }
  };

  const handleReturnToUpoint = () => {
    const fallbackUrl =
      import.meta.env.VITE_UPOINT_URL || 'https://upoint-alpha.vercel.app';
    window.location.href = initialParams.returnUrl || fallbackUrl;
  };

  const handleBookFollowupInUpoint = () => {
    try {
      const draft = {
        activeModuleId,
        patientName,
        patientDob,
        anamnesis,
        mode,
        urethra,
        prostaticUrethra,
        bladderNotes,
        lesions,
        cisAreas,
        orificesAltered,
        rightOrificeAltered,
        leftOrificeAltered,
        orificesNotes,
        conclusions,
        indications,
      };
      localStorage.setItem('refu_pending_draft', JSON.stringify(draft));
    } catch {
      // ignora
    }

    const baseUpoint =
      import.meta.env.VITE_UPOINT_URL || 'https://upoint-alpha.vercel.app';
    const currentReturn = new URL(window.location.href);
    currentReturn.searchParams.delete('followup_date');
    currentReturn.searchParams.delete('followup_time');
    currentReturn.searchParams.delete('followup_clinic');

    const target = new URL(baseUpoint);
    target.searchParams.set('action', 'book_followup');
    if (initialParams.appointmentId) {
      target.searchParams.set('appointment_id', initialParams.appointmentId);
    }
    if (patientName) target.searchParams.set('patient', patientName);
    if (patientDob) target.searchParams.set('dob', patientDob);
    target.searchParams.set('return_url', currentReturn.toString());

    window.location.href = target.toString();
  };

  const handleApplyImportedText = (targetField, text) => {
    if (targetField === 'anamnesis') {
      setAnamnesis((prev) => (prev ? `${prev}\n${text}` : text));
    } else if (targetField === 'bladderNotes') {
      setBladderNotes((prev) => (prev ? `${prev}\n${text}` : text));
    } else if (targetField === 'conclusions') {
      setConclusions((prev) => (prev ? `${prev}\n${text}` : text));
    }
    setRefined(null);
  };

  const applyRegularMode = () => {
    const defs = getSafeDefaults(activeModule);
    setMode('regular');
    setUrethra(defs.urethra);
    setProstaticUrethra(defs.prostaticUrethra);
    setBladderNotes(defs.bladderNotes);
    setOrificesAltered(false);
    setRightOrificeAltered(false);
    setLeftOrificeAltered(false);
    setOrificesNotes(defs.orificesNotes);
    setLesions([]);
    setCisAreas([]);
    setConclusions(defs.conclusions);
    setIndications(defs.indications);
    setRefined(null);
  };

  const applyAlteredMode = () => {
    setMode('altered');
    setConclusions('');
    setIndications('');
    setRefined(null);
  };

  const applyTemplateDraft = () => {
    const defs = getSafeDefaults(activeModule);
    setBladderNotes(defs.bladderNotes);
    setConclusions(defs.conclusions);
    setIndications(defs.indications);
    setRefined(null);
  };

  const applyRefinedToEditor = () => {
    if (!refined) return;
    if (refined.descrizione) setBladderNotes(refined.descrizione);
    if (refined.conclusioni !== undefined) setConclusions(refined.conclusioni);
    if (refined.indicazioni !== undefined) setIndications(refined.indicazioni);
  };

  const addLesion = () => {
    setLesions((prev) => [
      ...prev,
      {
        id: Date.now(),
        zoneId: selectedZoneId,
        aspect: 'peduncolato',
        consistency: 'papillare',
        sizeMm: 10,
      },
    ]);
    setRefined(null);
  };

  const removeLesion = (id) => {
    setLesions((prev) => prev.filter((x) => x.id !== id));
    setRefined(null);
  };

  const addCisArea = () => {
    setCisAreas((prev) => [
      ...prev,
      { id: Date.now(), zoneId: selectedZoneId, sizeMm: 15, notes: '' },
    ]);
    if (!indications.toLowerCase().includes('biopsi')) {
      setIndications('Si indica biopsia mirata su area sospetta in NBI e/o TURB.');
    }
    setRefined(null);
  };

  const removeCisArea = (id) => {
    setCisAreas((prev) => prev.filter((x) => x.id !== id));
    setRefined(null);
  };

  const buildPayload = () => ({
    templateId: activeModule.id,
    mode: hasBladderPanel ? mode : 'custom',
    anamnesis,
    urethra: hasBladderPanel ? urethra : '',
    prostaticUrethra: hasBladderPanel ? prostaticUrethra : '',
    bladderNotes,
    lesions: hasBladderPanel ? lesions : [],
    cisAreas: hasBladderPanel ? cisAreas : [],
    orificesAltered: hasBladderPanel ? orificesAltered : false,
    rightOrificeAltered: hasBladderPanel ? rightOrificeAltered : false,
    leftOrificeAltered: hasBladderPanel ? leftOrificeAltered : false,
    orificesNotes: hasBladderPanel ? orificesNotes : '',
    conclusions,
    indications,
  });

  const handleRefineReport = async () => {
    setProcessingReport(true);
    const out = await refineReportWithAI(buildPayload(), activeModule);
    setRefined(out);
    setProcessingReport(false);
  };

  const handlePrintA4 = () => {
    const payload = buildPayload();
    const out = refined || buildClinicalFallbackReport(payload, activeModule);
    printRefuReportA4({
      activeModule,
      reportData: {
        patientName,
        patientDob,
        anamnesis,
        mode: payload.mode,
        lesions: payload.lesions,
        cisAreas: payload.cisAreas,
        rightOrificeAltered: payload.rightOrificeAltered,
        leftOrificeAltered: payload.leftOrificeAltered,
        refinedDescription: out.descrizione,
        refinedConclusions: out.conclusioni,
        refinedIndications: out.indicazioni,
      },
    });
  };

  const loadTestNegative = () => {
    setActiveModuleId('cystoscopy');
    setPatientName('ROSSI MARIO');
    setPatientDob('14/05/1968');
    setAnamnesis('Controllo per microematuria asintomatica.');
    applyRegularMode();
  };

  const loadTestComplex = () => {
    setActiveModuleId('cystoscopy');
    setPatientName('BIANCHI LUIGI');
    setPatientDob('03/11/1959');
    setAnamnesis('Macroematuria monosintomatica; fumatore.');
    setMode('altered');
    setUrethra('Calibro regolare, mucosa normotrofica, assenza di stenosi.');
    setProstaticUrethra('Normoconformata, priva di lesioni endoluminali.');
    setBladderNotes(
      'Vescica di adeguata capacità e distensibilità; mezzo di distensione limpido.'
    );
    setLesions([
      {
        id: 1,
        zoneId: 'parete_laterale_dx',
        aspect: 'peduncolato',
        consistency: 'papillare',
        sizeMm: 25,
      },
    ]);
    setCisAreas([
      {
        id: 2,
        zoneId: 'parete_posteriore',
        sizeMm: 18,
        notes: 'area ipervascolare a margini sfumati',
      },
    ]);
    setOrificesAltered(true);
    setRightOrificeAltered(true);
    setLeftOrificeAltered(false);
    setOrificesNotes(
      'Meato ureterale destro non visibile (verosimilmente coinvolto dalla lesione); ostio sinistro ortotopico e regolare.'
    );
    setConclusions(
      'Neoformazione papillare vescicale destra (2,5 cm) e area sospetta per CIS in parete posteriore.'
    );
    setIndications(
      'Programmazione di TURB urgente con biopsia mirata su parete posteriore.'
    );
    setRefined(null);
  };

  return (
    <div className="rf-shell">
      <header className="rf-topbar">
        <div className="rf-topbar-group">
          <button
            type="button"
            className="up-home-brand-wrap"
            onClick={handleReturnToUpoint}
            title="Torna alla lista pazienti su Upoint"
            aria-label="Torna a Upoint"
          >
            <span className="up-tactile-u-btn">
              <span className="up-tactile-u-glyph">U</span>
            </span>
          </button>

          <RefuLogo
            height={34}
            onClick={() => setActiveModuleId('cystoscopy')}
            title="RefU"
          />

          <div className="rf-segmented" role="tablist" aria-label="Seleziona modulo">
            {topLevelModules.map((m) => {
              const icon = m.icon || '📄';
              const isActive =
                activeModuleId === m.id || activeModule.parentModuleId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`rf-seg-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveModuleId(m.id)}
                  title={m.title || m.label}
                >
                  <span>{icon}</span>
                  <span>{m.shortLabel || m.label || m.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rf-topbar-group" style={{ gap: 10 }}>
          <button type="button" onClick={loadTestNegative} className="rf-btn ghost">
            Negativo
          </button>
          <button type="button" onClick={loadTestComplex} className="rf-btn ghost">
            Complesso
          </button>

          <button
            type="button"
            className="rf-icon-btn"
            onClick={() => setTheme((t) => (t === 'day' ? 'blackboard' : 'day'))}
            title={theme === 'day' ? 'Tema Lavagna' : 'Tema Giorno'}
            aria-label="Cambia tema"
          >
            {theme === 'day' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <ClinicalTextImporter
        activeModule={activeModule}
        patientName={patientName}
        patientDob={patientDob}
        onApplyText={handleApplyImportedText}
      />

      {hasProstatePanel && (
        <ProstateBiopsyPanel
          onImportToAnamnesis={(text) =>
            setAnamnesis((prev) => (prev ? `${prev}\n\n${text}` : text))
          }
          onSyncGeneratedFields={({ description, conclusions: c, indications: i }) => {
            setBladderNotes(description);
            setConclusions(c);
            setIndications(i);
            setRefined(null);
          }}
        />
      )}

      <section className="rf-card">
        <div
          className={hasBladderPanel ? 'rf-grid-patient' : 'rf-grid-2'}
          style={{ alignItems: 'end' }}
        >
          <div>
            <label className="rf-label">Paziente (Cognome Nome)</label>
            <input
              className="rf-input"
              placeholder="Es. ROSSI MARIO"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
            />
          </div>
          <div>
            <label className="rf-label">Data di nascita</label>
            <input
              className="rf-input"
              placeholder="GG/MM/AAAA"
              value={patientDob}
              onChange={(e) => setPatientDob(e.target.value)}
            />
          </div>
          {hasBladderPanel && (
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={applyRegularMode}
                className={`rf-btn ${mode === 'regular' ? 'regular-active' : ''}`}
              >
                Esame Regolare
              </button>
              <button
                type="button"
                onClick={applyAlteredMode}
                className={`rf-btn ${mode === 'altered' ? 'altered-active' : ''}`}
              >
                Alterazione
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="rf-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {isInVisitArea && (
          <div style={{ width: '100%' }}>
            <label className="rf-label rf-label-inline">
              <span>Area clinica e Template visita (EAU 2026)</span>
              {activeModule.parentModuleId === 'urology_visit' && (
                <span className="rf-active-area-pill">
                  <VisitAreaIcon
                    iconId={activeModule.iconId || activeVisitMacro}
                    size={14}
                    active
                  />
                  <span>{activeModule.shortLabel || activeModule.label}</span>
                  {activeModule.badge && (
                    <span style={{ opacity: 0.75, fontSize: 10.5 }}>
                      · {activeModule.badge}
                    </span>
                  )}
                </span>
              )}
            </label>

            {/* LIVELLO 1: 5 ICONE MACRO-AREA */}
            <div
              role="group"
              aria-label="Seleziona macro-area visita"
              className="rf-macro-bar"
            >
              {VISIT_MACRO_GROUPS.map((macro) => {
                const isSelected = activeVisitMacro === macro.id;
                return (
                  <button
                    key={macro.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={macro.label}
                    data-tooltip={macro.label}
                    title={macro.label}
                    className={`rf-btn rf-icon-only-btn ${isSelected ? 'active' : 'ghost'}`}
                    onClick={() => handleSelectVisitMacro(macro)}
                  >
                    <VisitAreaIcon
                      iconId={macro.iconId}
                      size={20}
                      active={isSelected}
                    />
                  </button>
                );
              })}
            </div>

            {/* LIVELLO 2: PILLOLE DEI TEMPLATE DEDICATI PER LA MACRO-AREA ATTIVA */}
            {currentMacroTemplates.length > 0 && (
              <div
                role="group"
                aria-label="Seleziona template specifico"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                {currentMacroTemplates.map((tpl) => {
                  const isTplActive = activeModuleId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      aria-pressed={isTplActive}
                      className={`rf-btn ${isTplActive ? 'active' : 'ghost'}`}
                      style={{ padding: '5px 11px', fontSize: 12 }}
                      onClick={() => handleSelectVisitTemplate(tpl)}
                      title={`${tpl.label}${tpl.badge ? ` (${tpl.badge})` : ''}`}
                    >
                      <span>{tpl.shortLabel || tpl.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {pendingVisitNotice && (
              <div style={{ marginTop: 8, fontSize: 12, color: 'var(--accent-gold)' }}>
                {pendingVisitNotice}
              </div>
            )}
          </div>
        )}

        <div>
          <label className="rf-label">Anamnesi ed Appunti di visita</label>
          <textarea
            rows={3}
            className="rf-textarea"
            placeholder="Appunti grezzi, sintomi, terapie, esami in visione..."
            value={anamnesis}
            onChange={(e) => setAnamnesis(e.target.value)}
          />
        </div>

        {hasBladderPanel && (
          <div className="rf-grid-2">
            <div>
              <label className="rf-label">Uretra</label>
              <input
                className="rf-input"
                value={urethra}
                onChange={(e) => setUrethra(e.target.value)}
              />
            </div>
            <div>
              <label className="rf-label">Uretra prostatica</label>
              <input
                className="rf-input"
                value={prostaticUrethra}
                onChange={(e) => setProstaticUrethra(e.target.value)}
              />
            </div>
          </div>
        )}

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6,
            }}
          >
            <label className="rf-label" style={{ margin: 0 }}>
              {hasBladderPanel
                ? 'Vescica / Referto base (template)'
                : 'Obiettività / Descrizione'}
            </label>
            <button
              type="button"
              className="rf-btn ghost"
              style={{ padding: '4px 10px', fontSize: 11.5 }}
              title={`Ripristina il template di ${activeTemplateName}`}
              onClick={applyTemplateDraft}
            >
              <span>Applica template: {activeTemplateName}</span>
            </button>
          </div>
          <textarea
            rows={hasBladderPanel ? 3 : 6}
            className="rf-textarea"
            value={bladderNotes}
            onChange={(e) => setBladderNotes(e.target.value)}
          />
        </div>
      </section>

      {hasBladderPanel && mode === 'altered' && (
        <section className="rf-card">
          <div className="rf-grid-altered">
            <div>
              <div className="rf-section-title" style={{ marginBottom: 4 }}>
                Lesioni & Sospetto CIS (NBI)
              </div>
              <div className="rf-section-sub" style={{ marginBottom: 12 }}>
                Clicca una zona sullo schema → sede attiva:{' '}
                <strong style={{ color: 'var(--accent-gold)' }}>
                  {getBladderZoneById(selectedZoneId).label}
                </strong>
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <button type="button" onClick={addLesion} className="rf-btn">
                  + Neoformazione
                </button>
                <button type="button" onClick={addCisArea} className="rf-btn gold">
                  + Sospetto CIS (NBI)
                </button>
              </div>

              {lesions.map((l, idx) => (
                <div key={l.id} className="rf-lesion-row">
                  <strong>#{idx + 1} {getBladderZoneById(l.zoneId).label}</strong>
                  <select
                    className="rf-select"
                    style={{ width: 'auto', padding: '3px 6px', fontSize: 12 }}
                    value={l.aspect}
                    onChange={(e) =>
                      setLesions((prev) =>
                        prev.map((x) => (x.id === l.id ? { ...x, aspect: e.target.value } : x))
                      )
                    }
                  >
                    <option value="peduncolato">peduncolato</option>
                    <option value="sessile">sessile</option>
                  </select>
                  <select
                    className="rf-select"
                    style={{ width: 'auto', padding: '3px 6px', fontSize: 12 }}
                    value={l.consistency}
                    onChange={(e) =>
                      setLesions((prev) =>
                        prev.map((x) =>
                          x.id === l.id ? { ...x, consistency: e.target.value } : x
                        )
                      )
                    }
                  >
                    <option value="papillare">papillare</option>
                    <option value="solido">solido</option>
                  </select>
                  <input
                    type="number"
                    min={2}
                    max={60}
                    className="rf-input"
                    style={{ width: 60, padding: '3px 6px', fontSize: 12 }}
                    value={l.sizeMm}
                    onChange={(e) =>
                      setLesions((prev) =>
                        prev.map((x) => (x.id === l.id ? { ...x, sizeMm: e.target.value } : x))
                      )
                    }
                  />
                  <span>mm</span>
                  <button
                    type="button"
                    onClick={() => removeLesion(l.id)}
                    style={{ marginLeft: 'auto', border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontWeight: 700 }}
                  >
                    ✕
                  </button>
                </div>
              ))}

              {cisAreas.map((c, idx) => (
                <div key={c.id} className="rf-cis-row">
                  <strong>CIS #{idx + 1} {getBladderZoneById(c.zoneId).label}</strong>
                  <input
                    type="number"
                    min={4}
                    max={50}
                    className="rf-input"
                    style={{ width: 56, padding: '3px 6px', fontSize: 12 }}
                    value={c.sizeMm}
                    onChange={(e) =>
                      setCisAreas((prev) =>
                        prev.map((x) => (x.id === c.id ? { ...x, sizeMm: e.target.value } : x))
                      )
                    }
                  />
                  <span>mm</span>
                  <input
                    className="rf-input"
                    style={{ flex: 1, minWidth: 110, padding: '3px 6px', fontSize: 12 }}
                    placeholder="Note NBI"
                    value={c.notes}
                    onChange={(e) =>
                      setCisAreas((prev) =>
                        prev.map((x) => (x.id === c.id ? { ...x, notes: e.target.value } : x))
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => removeCisArea(c.id)}
                    style={{ border: 'none', background: 'transparent', color: '#facc15', cursor: 'pointer', fontWeight: 700 }}
                  >
                    ✕
                  </button>
                </div>
              ))}

              <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                <label style={{ fontSize: 12.5, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={orificesAltered}
                    onChange={(e) => setOrificesAltered(e.target.checked)}
                  />
                  Osti ureterali alterati
                </label>
                {orificesAltered && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 14, marginBottom: 6, fontSize: 12.5 }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <input
                          type="checkbox"
                          checked={rightOrificeAltered}
                          onChange={(e) => setRightOrificeAltered(e.target.checked)}
                        />
                        Destro (ODx)
                      </label>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <input
                          type="checkbox"
                          checked={leftOrificeAltered}
                          onChange={(e) => setLeftOrificeAltered(e.target.checked)}
                        />
                        Sinistro (OSx)
                      </label>
                    </div>
                    <input
                      className="rf-input"
                      placeholder="Es. neoplasia, eiaculante ematico, non visibile, a buca da golf"
                      value={orificesNotes}
                      onChange={(e) => setOrificesNotes(e.target.value)}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="rf-map-box">
              <BladderMapSvg
                selectedZoneId={selectedZoneId}
                onSelectZone={setSelectedZoneId}
                lesions={lesions}
                cisAreas={cisAreas}
                rightOrificeAltered={rightOrificeAltered}
                leftOrificeAltered={leftOrificeAltered}
                width={270}
              />
              <div style={{ fontSize: 10.5, color: '#52525b', marginTop: 6, textAlign: 'center' }}>
                Scala proporzionale (mm) • Rosso: neoformazione • Giallo: CIS/NBI
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="rf-card">
        <div className="rf-grid-2">
          <div>
            <label className="rf-label">Conclusioni</label>
            <textarea
              rows={2}
              className="rf-textarea"
              value={conclusions}
              onChange={(e) => setConclusions(e.target.value)}
            />
          </div>
          <div>
            <label className="rf-label">Indicazioni</label>
            <textarea
              rows={2}
              className="rf-textarea"
              value={indications}
              onChange={(e) => setIndications(e.target.value)}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <span className="rf-section-sub" style={{ margin: 0 }}>
            Serve un controllo di follow-up? Prenotalo e inserisci data, ora e ambulatorio nel referto.
          </span>
          <button
            type="button"
            className="rf-btn gold"
            onClick={handleBookFollowupInUpoint}
          >
            Programma controllo su Upoint
          </button>
        </div>
      </section>

      {refined && (
        <section className="rf-card rf-preview-box">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
              marginBottom: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div className="rf-label" style={{ margin: 0 }}>
                Anteprima referto
              </div>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: refined.usedFallback
                    ? 'rgba(239, 68, 68, 0.16)'
                    : 'rgba(34, 197, 94, 0.16)',
                  color: refined.usedFallback ? '#f87171' : '#4ade80',
                  border: `1px solid ${
                    refined.usedFallback
                      ? 'rgba(239, 68, 68, 0.45)'
                      : 'rgba(34, 197, 94, 0.45)'
                  }`,
                }}
              >
                {refined.usedFallback ? '⚠️ Fallback locale' : '✅ Gemini AI attivo'}
              </span>
            </div>

            <button
              type="button"
              className="rf-btn ghost"
              style={{ padding: '4px 10px', fontSize: 11.5 }}
              onClick={applyRefinedToEditor}
            >
              Applica ai campi
            </button>
          </div>

          {refined.usedFallback && refined.fallbackReason && (
            <div
              style={{
                marginBottom: 10,
                padding: '7px 10px',
                borderRadius: 8,
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                fontSize: 12,
                color: '#fca5a5',
                wordBreak: 'break-word',
              }}
            >
              <strong>Motivo errore AI:</strong> {refined.fallbackReason}
            </div>
          )}

          {Array.isArray(refined.missingData) && refined.missingData.length > 0 && (
            <div
              style={{
                marginBottom: 10,
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid var(--accent-gold)',
                fontSize: 12,
                color: 'var(--accent-gold)',
              }}
            >
              <strong>Dati consigliati mancanti negli appunti:</strong>{' '}
              {refined.missingData.join(' · ')}
            </div>
          )}

          <p
            style={{
              margin: '0 0 8px',
              fontSize: 13.5,
              lineHeight: 1.55,
              whiteSpace: 'pre-wrap',
            }}
          >
            {refined.descrizione}
          </p>
          <p
            style={{
              margin: '0 0 6px',
              fontSize: 13.5,
              whiteSpace: 'pre-wrap',
            }}
          >
            <strong>Conclusioni:</strong> {refined.conclusioni}
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              whiteSpace: 'pre-wrap',
            }}
          >
            <strong>Indicazioni:</strong> {refined.indicazioni}
          </p>
        </section>
      )}

      <div className="rf-action-bar">
        <button
          type="button"
          onClick={handleRefineReport}
          disabled={processingReport}
          className="rf-btn rf-btn-lg"
        >
          {processingReport ? 'Elaborazione in corso...' : 'Rielabora testo'}
        </button>
        <button
          type="button"
          onClick={handlePrintA4}
          className="rf-btn primary-red rf-btn-lg"
        >
          Esporta PDF (A4)
        </button>
      </div>
    </div>
  );
}
