import React, { useState, useMemo, useEffect } from 'react';
import { RefuLogo } from './components/RefuLogo';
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
    return { moduleId: '', patient: '', dob: '', clinic: '', room: '', anamnesis: '' };
  }
  const sp = new URLSearchParams(window.location.search);
  return {
    moduleId: sp.get('module') || '',
    patient: sp.get('patient') || '',
    dob: sp.get('dob') || '',
    clinic: sp.get('clinic') || '',
    room: sp.get('room') || '',
    anamnesis: sp.get('anamnesis') || '',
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

  const [activeModuleId, setActiveModuleId] = useState(initialModule.id);
  const activeModule = REF_U_MODULES[activeModuleId] || REF_U_MODULES.cystoscopy;
  const isCystoscopy = activeModule.id === 'cystoscopy';

  const [patientName, setPatientName] = useState(initialParams.patient);
  const [patientDob, setPatientDob] = useState(initialParams.dob);
  const [anamnesis, setAnamnesis] = useState(initialParams.anamnesis);
  const [mode, setMode] = useState('regular'); // 'regular' | 'altered'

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

  // Quando si cambia modulo, aggiorna i valori standard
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
      setIndications(
        'Si indica biopsia mirata su area sospetta in NBI e/o TURB.'
      );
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

  const inputStyle = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 6,
    border: '1px solid #d4d4d8',
    fontSize: 13,
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: '#52525b',
    marginBottom: 4,
  };

  const btnStyle = (active, accent = '#18181b') => ({
    padding: '8px 12px',
    borderRadius: 6,
    border: `1px solid ${active ? accent : '#d4d4d8'}`,
    background: active ? accent : '#ffffff',
    color: active ? '#ffffff' : '#18181b',
    fontWeight: 700,
    fontSize: 12.5,
    cursor: 'pointer',
  });

  return (
    <div
      style={{
        maxWidth: 1020,
        margin: '0 auto',
        padding: '20px 18px 40px',
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif",
        color: '#18181b',
      }}
    >
      {/* Header RefU */}
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          borderBottom: '2px solid #18181b',
          paddingBottom: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <RefuLogo height={34} />
          <select
            value={activeModuleId}
            onChange={(e) => setActiveModuleId(e.target.value)}
            style={{
              padding: '6px 10px',
              borderRadius: 6,
              border: '1px solid #d4d4d8',
              fontSize: 13,
              fontWeight: 600,
              background: '#fafafa',
            }}
          >
            {Object.values(REF_U_MODULES).map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={loadTestNegative} style={btnStyle(false)}>
            Simula Negativo
          </button>
          <button type="button" onClick={loadTestComplex} style={btnStyle(false)}>
            Simula Complesso
          </button>
        </div>
      </header>

      {/* Dati Paziente + Switch Regolare/Alterazione */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr auto',
          gap: 12,
          alignItems: 'end',
          marginBottom: 14,
          padding: 12,
          border: '1px solid #e4e4e7',
          borderRadius: 8,
          background: '#fafafa',
        }}
      >
        <div>
          <label style={labelStyle}>Paziente (Cognome Nome)</label>
          <input
            style={inputStyle}
            placeholder="Es. ROSSI MARIO"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
          />
        </div>
        <div>
          <label style={labelStyle}>Data di nascita</label>
          <input
            style={inputStyle}
            placeholder="GG/MM/AAAA"
            value={patientDob}
            onChange={(e) => setPatientDob(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            onClick={applyRegularMode}
            style={btnStyle(mode === 'regular', '#16a34a')}
          >
            Esame Regolare
          </button>
          <button
            type="button"
            onClick={applyAlteredMode}
            style={btnStyle(mode === 'altered', '#dc2626')}
          >
            Alterazione
          </button>
        </div>
      </div>

      {/* Anamnesi */}
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Anamnesi ed Indicazione</label>
        <textarea
          rows={2}
          style={inputStyle}
          placeholder="Es. Macroematuria, controllo post-TURB, microematuria..."
          value={anamnesis}
          onChange={(e) => setAnamnesis(e.target.value)}
        />
      </div>

      {/* Distretti Cistoscopia */}
      {isCystoscopy && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div>
            <label style={labelStyle}>Uretra</label>
            <input
              style={inputStyle}
              value={urethra}
              onChange={(e) => setUrethra(e.target.value)}
            />
          </div>
          <div>
            <label style={labelStyle}>Uretra prostatica</label>
            <input
              style={inputStyle}
              value={prostaticUrethra}
              onChange={(e) => setProstaticUrethra(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Note Vescica / Obiettività generale */}
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {isCystoscopy ? 'Vescica (capacità, distensibilità, mezzo)' : 'Obiettività / Descrizione'}
        </label>
        <textarea
          rows={2}
          style={inputStyle}
          value={bladderNotes}
          onChange={(e) => setBladderNotes(e.target.value)}
        />
      </div>

      {/* Sezione Alterazioni + Mappa Vescicale Interattiva */}
      {isCystoscopy && mode === 'altered' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.25fr 1fr',
            gap: 16,
            padding: 14,
            border: '1px solid #d4d4d8',
            borderRadius: 8,
            background: '#ffffff',
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
              Lesioni & Sospetto CIS (NBI)
            </div>
            <div style={{ fontSize: 12, color: '#52525b', marginBottom: 10 }}>
              Clicca una zona sullo schema → sede attiva:{' '}
              <strong style={{ color: '#18181b' }}>
                {getBladderZoneById(selectedZoneId).label}
              </strong>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <button type="button" onClick={addLesion} style={btnStyle(false)}>
                + Neoformazione
              </button>
              <button type="button" onClick={addCisArea} style={btnStyle(false)}>
                + Sospetto CIS (NBI)
              </button>
            </div>

            {lesions.map((l, idx) => (
              <div
                key={l.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 6,
                  padding: 8,
                  borderRadius: 6,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  fontSize: 12,
                  marginBottom: 6,
                }}
              >
                <strong>#{idx + 1} {getBladderZoneById(l.zoneId).label}</strong>
                <select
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
                  style={{ width: 58, padding: '2px 4px' }}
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
                  style={{ marginLeft: 'auto', border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer', fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            ))}

            {cisAreas.map((c, idx) => (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 6,
                  padding: 8,
                  borderRadius: 6,
                  background: '#fefce8',
                  border: '1px solid #fde047',
                  fontSize: 12,
                  marginBottom: 6,
                }}
              >
                <strong>CIS #{idx + 1} {getBladderZoneById(c.zoneId).label}</strong>
                <input
                  type="number"
                  min={4}
                  max={50}
                  style={{ width: 54, padding: '2px 4px' }}
                  value={c.sizeMm}
                  onChange={(e) =>
                    setCisAreas((prev) =>
                      prev.map((x) => (x.id === c.id ? { ...x, sizeMm: e.target.value } : x))
                    )
                  }
                />
                <span>mm</span>
                <input
                  style={{ flex: 1, minWidth: 120, padding: '2px 6px' }}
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
                  style={{ border: 'none', background: 'transparent', color: '#b45309', cursor: 'pointer', fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            ))}

            <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #e4e4e7' }}>
              <label style={{ fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={orificesAltered}
                  onChange={(e) => setOrificesAltered(e.target.checked)}
                />{' '}
                Osti ureterali alterati
              </label>
              {orificesAltered && (
                <div style={{ marginTop: 6 }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 6, fontSize: 12 }}>
                    <label>
                      <input
                        type="checkbox"
                        checked={rightOrificeAltered}
                        onChange={(e) => setRightOrificeAltered(e.target.checked)}
                      />{' '}
                      Destro (ODx)
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={leftOrificeAltered}
                        onChange={(e) => setLeftOrificeAltered(e.target.checked)}
                      />{' '}
                      Sinistro (OSx)
                    </label>
                  </div>
                  <input
                    style={inputStyle}
                    placeholder="Es. neoplasia, eiaculante ematico, non visibile, a buca da golf"
                    value={orificesNotes}
                    onChange={(e) => setOrificesNotes(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              borderLeft: '1px solid #e4e4e7',
              paddingLeft: 12,
            }}
          >
            <BladderMapSvg
              selectedZoneId={selectedZoneId}
              onSelectZone={setSelectedZoneId}
              lesions={lesions}
              cisAreas={cisAreas}
              rightOrificeAltered={rightOrificeAltered}
              leftOrificeAltered={leftOrificeAltered}
              width={275}
            />
            <div style={{ fontSize: 10, color: '#52525b', marginTop: 6, textAlign: 'center' }}>
              Scala proporzionale al diametro in mm • Rosso: neoformazione • Giallo: CIS/NBI
            </div>
          </div>
        </div>
      )}

      {/* Conclusioni e Indicazioni */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <label style={labelStyle}>Conclusioni</label>
          <textarea
            rows={2}
            style={inputStyle}
            value={conclusions}
            onChange={(e) => setConclusions(e.target.value)}
          />
        </div>
        <div>
          <label style={labelStyle}>Indicazioni</label>
          <textarea
            rows={2}
            style={inputStyle}
            value={indications}
            onChange={(e) => setIndications(e.target.value)}
          />
        </div>
      </div>

      {/* Anteprima testo AI */}
      {refined && (
        <div
          style={{
            padding: 12,
            borderRadius: 8,
            border: '1px solid #d4d4d8',
            borderLeft: '3px solid #dc2626',
            background: '#fafafa',
            marginBottom: 14,
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>
            Anteprima Referto Elaborato (AI)
          </div>
          <p style={{ margin: '0 0 8px' }}>{refined.descrizione}</p>
          <p style={{ margin: '0 0 4px' }}>
            <strong>Conclusioni:</strong> {refined.conclusioni}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Indicazioni:</strong> {refined.indicazioni}
          </p>
        </div>
      )}

      {/* Azioni finali */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          type="button"
          onClick={handleRefineAI}
          disabled={loadingAI}
          style={btnStyle(false)}
        >
          {loadingAI ? 'Elaborazione AI...' : '✨ Rielabora con AI'}
        </button>
        <button
          type="button"
          onClick={handlePrintA4}
          style={btnStyle(true, '#dc2626')}
        >
          🖨️ Esporta PDF (Singola pagina A4)
        </button>
      </div>
    </div>
  );
}
