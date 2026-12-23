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
  const isCystoscopy = activeModule.id === 'cystoscopy';
  const isProstateBiopsy = activeModule.id === 'prostate_biopsy';

  const [patientName, setPatientName] = useState(initialParams.patient);
  const [patientDob, setPatientDob] = useState(initialParams.dob);
  const [anamnesis, setAnamnesis] = useState(initialParams.anamnesis);
  const [mode, setMode] = useState('regular');

  const [urethra, setUrethra] = useState(activeModule.regularDefaults.urethra || '');
  const [prostaticUrethra, setProstaticUrethra] = useState(
    activeModule.regularDefaults.prostaticUrethra || ''
  );
  const [bladderNotes, setBladderNotes] = useState(
    activeModule.regularDefaults.bladderNotes || ''
  );
  const [selectedZoneId, setSelectedZoneId] = useState('parete_laterale_dx');

  const [lesions, setLesions] = useState([]);
  const [cisAreas, setCisAreas] = useState([]);

  const [orificesAltered, setOrificesAltered] = useState(false);
  const [rightOrificeAltered, setRightOrificeAltered] = useState(false);
  const [leftOrificeAltered, setLeftOrificeAltered] = useState(false);
  const [orificesNotes, setOrificesNotes] = useState(
    activeModule.regularDefaults.orificesNotes || ''
  );

  const [conclusions, setConclusions] = useState(
    activeModule.regularDefaults.conclusions || ''
  );
  const [indications, setIndications] = useState(
    activeModule.regularDefaults.indications || ''
  );

  const [refined, setRefined] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    const defs = activeModule.regularDefaults || {};
    if (mode === 'regular') {
      setUrethra(defs.urethra || '');
      setProstaticUrethra(defs.prostaticUrethra || '');
      setBladderNotes(defs.bladderNotes || '');
      setOrificesNotes(defs.orificesNotes || '');
      setConclusions(defs.conclusions || '');
      setIndications(defs.indications || '');
    }
    setRefined(null);
  }, [activeModuleId]);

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
    const defs = activeModule.regularDefaults || {};
    setMode('regular');
    setUrethra(defs.urethra || '');
    setProstaticUrethra(defs.prostaticUrethra || '');
    setBladderNotes(defs.bladderNotes || '');
    setOrificesAltered(false);
    setRightOrificeAltered(false);
    setLeftOrificeAltered(false);
    setOrificesNotes(defs.orificesNotes || '');
    setLesions([]);
    setCisAreas([]);
    setConclusions(defs.conclusions || '');
    setIndications(defs.indications || '');
    setRefined(null);
  };

  const applyAlteredMode = () => {
    setMode('altered');
    setConclusions('');
    setIndications('');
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

  const buildPayload = () => ({
    mode,
    anamnesis,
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
  });

  const handleRefineAI = async () => {
    setLoadingAI(true);
    const out = await refineReportWithAI(buildPayload(), activeModule);
    setRefined(out);
    setLoadingAI(false);
  };

  const handlePrintA4 = () => {
    const out = refined || buildClinicalFallbackReport(buildPayload(), activeModule);
    printRefuReportA4({
      activeModule,
      reportData: {
        patientName,
        patientDob,
        anamnesis,
        mode,
        lesions,
        cisAreas,
        rightOrificeAltered,
        leftOrificeAltered,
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
      {/* Topbar in stile Upoint */}
      <header className="rf-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: '
