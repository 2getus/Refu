import React, { useState, useMemo, useEffect } from 'react';
import { RefuLogo } from './components/RefuLogo';
import { ClinicalTextImporter } from './components/ClinicalTextImporter';
import { ProstateBiopsyPanel } from './components/ProstateBiopsyPanel';
import {
  BladderMapSvg,
  getBladderZoneById,
} from './components/BladderMapSvg';
import {
  REF_U_MODULES,
  resolveModuleFromUpoint,
} from './engine/moduleRegistry';
import {
  refineReportWithAI,
  buildClinicalFallbackReport,
} from './engine/aiRefine';
import { printRefuReportA4 } from './engine/printRefuA4';

function resolveIndicationKeyForMacro(macroId, contextText = '', moduleObj = null) {
  const groups = moduleObj?.macroGroups || {};
  const group = groups[macroId];
  if (!group) return '';

  const text = String(contextText || '').toLowerCase();

  if (macroId === 'oncologia') {
    if (/testicol|didim|scrot|afp|bhcg|hcg|ldh/.test(text)) {
      return 'neoformazione_testicolare';
    }
    if (/vescic|turb|cis\b|nmibc|mibc|citologi/.test(text)) {
      return 'neoformazione_vescicale';
    }
    if (/ren[ei]|rene|bosniak|massa\s+renal|neoformazione\s+renal/.test(text)) {
      return 'neoformazione_renale';
    }
    if (/psa|psad|pi-?rads|biopsia\s+prostatic|gleason|isup/.test(text)) {
      return 'psa_followup';
    }
  }

  return group.defaultIndicationKey || group.subKeys?.[0] || '';
}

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
  const activeModule = REF_U_MODULES[activeModuleId] || REF_U_MODULES.cystoscopy;
  const panelType = activeModule.interactivePanel || null;
  const hasBladderPanel = panelType === 'bladder_map';
  const hasProstatePanel = panelType === 'prostate_biopsy';
  const macroGroupEntries = Object.values(activeModule.macroGroups || {});

  const initialDefs = useMemo(() => getSafeDefaults(activeModule), [activeModule]);

  const [patientName, setPatientName] = useState(initialParams.patient);
  const [patientDob, setPatientDob] = useState(initialParams.dob);
  const [anamnesis, setAnamnesis] = useState(initialParams.anamnesis);
  const [mode, setMode] = useState('regular');
  const [activeMacroGroup, setActiveMacroGroup] = useState(
    macroGroupEntries[0]?.id || ''
  );
  const [indicationKey, setIndicationKey] = useState(
    macroGroupEntries[0]?.defaultIndicationKey || ''
  );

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
        if (d.activeMacroGroup !== undefined) setActiveMacroGroup(d.activeMacroGroup);
        if (d.indicationKey !== undefined) setIndicationKey(d.indicationKey);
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
    const defs = getSafeDefaults(activeModule);
    const groups = Object.values(activeModule.macroGroups || {});
    if (groups.length > 0) {
      const first = groups[0];
      setActiveMacroGroup((prev) => (activeModule.macroGroups?.[prev] ? prev : first.id));
      setIndicationKey((prev) =>
        activeModule.indications?.[prev] ? prev : first.defaultIndicationKey || ''
      );
    } else {
      setActiveMacroGroup('');
      setIndicationKey('');
    }

    if (initialParams.followupDate) return;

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
        activeMacroGroup,
        indicationKey,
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
    if (defs.indications) setIndications(defs.indications);
    setRefined(null);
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

  const buildPayload = () => {
    const resolvedKey = activeMacroGroup
      ? resolveIndicationKeyForMacro(
          activeMacroGroup,
          `${anamnesis}\n${bladderNotes}`,
          activeModule
        ) || indicationKey
      : indicationKey;

    return {
      mode: hasBladderPanel ? mode : 'custom',
      macroGroup: activeMacroGroup,
      indicationKey: resolvedKey,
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
    };
  };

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
            {Object.values(REF_U_MODULES).map((m) => {
              const icon = m.icon || '📄';
              const isActive = activeModuleId === m.id;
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

        {macroGroupEntries.length > 0 && (
          <div style={{ width: '100%' }}>
            <label className="rf-label">Area clinica</label>
            <div
              role="group"
              aria-label="Macro gruppi clinici"
              className="rf-macro-bar"
            >
              {macroGroupEntries.map((grp) => {
                const isSelected = activeMacroGroup === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={grp.label}
                    data-tooltip={grp.label}
                    title={grp.label}
                    className={`rf-btn rf-icon-only-btn ${isSelected ? 'active' : 'ghost'}`}
                    onClick={() => {
                      setActiveMacroGroup(grp.id);
                      const nextKey = resolveIndicationKeyForMacro(
                        grp.id,
                        `${anamnesis}\n${bladderNotes}`,
                        activeModule
                      );
                      setIndicationKey(nextKey);
                      setRefined(null);
                    }}
                  >
                    <span aria-hidden="true">{grp.icon}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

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
              style={{ padding: '3px 8px', fontSize: 11.5 }}
              onClick={applyTemplateDraft}
            >
              Applica Template
            </button>
          </div>
          <textarea
            rows={3}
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
          <div className="rf-label" style={{ marginBottom: 6 }}>
            Anteprima referto
          </div>
          <p style={{ margin: '0 0 8px', fontSize: 13.5, lineHeight: 1.55 }}>
            {refined.descrizione}
          </p>
          <p style={{ margin: '0 0 4px', fontSize: 13.5 }}>
            <strong>Conclusioni:</strong> {refined.conclusioni}
          </p>
          <p style={{ margin: 0, fontSize: 13.5 }}>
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
