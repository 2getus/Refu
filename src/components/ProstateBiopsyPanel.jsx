import React, { useState, useRef } from 'react';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const SECTORS_12 = [
  { id: 'base_lat_dx', label: 'Base Lat Dx' },
  { id: 'base_med_dx', label: 'Base Med Dx' },
  { id: 'base_med_sx', label: 'Base Med Sx' },
  { id: 'base_lat_sx', label: 'Base Lat Sx' },
  { id: 'mid_lat_dx', label: 'Media Lat Dx' },
  { id: 'mid_med_dx', label: 'Media Med Dx' },
  { id: 'mid_med_sx', label: 'Media Med Sx' },
  { id: 'mid_lat_sx', label: 'Media Lat Sx' },
  { id: 'apex_lat_dx', label: 'Apice Lat Dx' },
  { id: 'apex_med_dx', label: 'Apice Med Dx' },
  { id: 'apex_med_sx', label: 'Apice Med Sx' },
  { id: 'apex_lat_sx', label: 'Apice Lat Sx' },
];

const ANESTHESIA_TYPES = [
  'Blocco periprostatico ecoguidato',
  'Infiltrazione piano perineale + periprostatico',
  'Anestesia locale gel uretrale + blocco',
  'Sedazione cosciente / anestesiologica',
];

async function readFileToText(file) {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.txt')) return (await file.text()).trim();
  if (lower.endsWith('.docx')) {
    const buf = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer: buf });
    return (res.value || '').trim();
  }
  if (lower.endsWith('.pdf')) {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    let out = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      out += content.items.map((it) => it.str).join(' ') + '\n';
    }
    return out.trim();
  }
  throw new Error('Formato non supportato (.pdf, .docx, .txt)');
}

export function ProstateBiopsyPanel({
  onImportToAnamnesis,
  onSyncGeneratedFields,
}) {
  const [technique, setTechnique] = useState('Fusion (RM / Eco)');
  const [approach, setApproach] = useState('Transperineale');

  // Anestesia e profilassi
  const [anesthesiaType, setAnesthesiaType] = useState(ANESTHESIA_TYPES[1]);
  const [anesthesiaDrug, setAnesthesiaDrug] = useState('Lidocaina 2% 10 ml');
  const [prophylaxis, setProphylaxis] = useState('Eseguita secondo protocollo aziendale');

  // Volume prostatico ed eco
  const [prostateVolMl, setProstateVolMl] = useState('');

  // Settori sistematici (12 standard preselezionabili)
  const [selectedSectors, setSelectedSectors] = useState(
    SECTORS_12.map((s) => s.id)
  );
  const [coresPerSector, setCoresPerSector] = useState(1);

  // Target RM (Fusion)
  const [targets, setTargets] = useState([]);
  const [rmnRawText, setRmnRawText] = useState('');
  const [loadingFile, setLoadingFile] = useState('');
  const [importErr, setImportErr] = useState('');

  const visitFileRef = useRef(null);
  const rmnFileRef = useRef(null);

  const toggleSector = (id) => {
    setSelectedSectors((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addTarget = () => {
    setTargets((prev) => [
      ...prev,
      {
        id: Date.now(),
        pirads: '4',
        zone: 'PZ (periferica)',
        side: 'Dx',
        level: 'Media',
        sizeMm: 10,
        cores: 3,
      },
    ]);
  };

  const updateTarget = (id, patch) => {
    setTargets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  };

  const removeTarget = (id) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
  };

  const handleFileImport = async (e, targetType) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportErr('');
    setLoadingFile(targetType);
    try {
      const txt = await readFileToText(file);
      if (!txt) {
        setImportErr('Nessun testo leggibile trovato nel file.');
      } else if (targetType === 'visit') {
        onImportToAnamnesis(`Visita precedente (${file.name}):\n${txt}`);
      } else {
        setRmnRawText((prev) => (prev ? `${prev}\n${txt}` : txt));
      }
    } catch (err) {
      setImportErr(err.message || 'Errore lettura file.');
    } finally {
      setLoadingFile('');
      e.target.value = '';
    }
  };

  const handleBuild40SecReport = () => {
    const activeSectorLabels = SECTORS_12.filter((s) =>
      selectedSectors.includes(s.id)
    ).map((s) => s.label);

    const sysCount = activeSectorLabels.length * Number(coresPerSector || 1);
    const targetedCount = targets.reduce(
      (sum, t) => sum + (Number(t.cores) || 0),
      0
    );

    const targetLines = targets.map(
      (t, idx) =>
        `Target #${idx + 1}: PI-RADS ${t.pirads}, zona ${t.zone}, lato ${t.side} (${t.level}), diametro ${t.sizeMm} mm — eseguiti ${t.cores} prelievi mirati.`
    );

    const volTxt = prostateVolMl
      ? `Volume prostatico ecografico: ~${prostateVolMl} ml. `
      : '';

    const description = [
      `Tecnica: biopsia prostatica ${technique} con accesso ${approach}.`,
      `Profilassi antibiotica: ${prophylaxis}. Anestesia eseguita con: ${anesthesiaType} (${anesthesiaDrug}).`,
      `${volTxt}Capsula prostatica integra e vescichette seminali simmetriche.`,
      rmnRawText.trim() ? `Riferimento RMN: ${rmnRawText.trim()}` : '',
      targetLines.length > 0 ? `Target Fusion RM/Eco:\n${targetLines.join('\n')}` : '',
      activeSectorLabels.length > 0
        ? `Prelievi sistematici (${sysCount} frustoli, ${coresPerSector}/settore): ${activeSectorLabels.join(', ')}.`
        : 'Nessun prelievo sistematico eseguito.',
      `Totale frustoli inviati per esame istologico: ${sysCount + targetedCount} (in contenitori separati ed etichettati).`,
      'Procedura ben tollerata, priva di complicanze immediate.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const conclusions = `Biopsia prostatica ${technique} ${approach} (${sysCount + targetedCount} prelievi totali${
      targetedCount > 0 ? `, di cui ${targetedCount} mirati su target` : ''
    }) eseguita senza complicanze immediate. In attesa di referto istologico definitivo.`;

    const indications =
      'Idratazione adeguata, riposo relativo per 24 ore ed evitare sforzi intensi. In caso di febbre >38°C, ritenzione urinaria acuta o macroematuria persistente/con coaguli accedere al Pronto Soccorso. Rivalutazione ambulatoriale al ritiro dell’istologico.';

    onSyncGeneratedFields({ description, conclusions, indications });
  };

  return (
    <section className="rf-card" style={{ borderColor: 'rgba(250, 204, 21, 0.35)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--accent-gold)' }}>
            Biopsia Prostatica — Workflow rapido 40 sec
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Seleziona tecnica, anestesia, settori standard e target RMN, poi clicca <strong>Genera testo nel referto</strong>.
          </div>
        </div>
        <button
          type="button"
          className="rf-btn primary-red"
          onClick={handleBuild40SecReport}
        >
          ⚡ Genera testo nel referto
        </button>
      </div>

      {/* Import rapido Visita Precedente + RMN */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <input
          ref={visitFileRef}
          type="file"
          accept=".pdf,.docx,.txt"
          style={{ display: 'none' }}
          onChange={(e) => handleFileImport(e, 'visit')}
        />
        <input
          ref={rmnFileRef}
          type="file"
          accept=".pdf,.docx,.txt"
          style={{ display: 'none' }}
          onChange={(e) => handleFileImport(e, 'rmn')}
        />
        <button
          type="button"
          className="rf-btn gold"
          disabled={loadingFile === 'visit'}
          onClick={() => visitFileRef.current?.click()}
        >
          {loadingFile === 'visit' ? 'Lettura...' : '📥 Importa Visita Precedente → Anamnesi'}
        </button>
        <button
          type="button"
          className="rf-btn gold"
          disabled={loadingFile === 'rmn'}
          onClick={() => rmnFileRef.current?.click()}
        >
          {loadingFile === 'rmn' ? 'Lettura...' : '📥 Importa Referto RMN'}
        </button>
      </div>

      {importErr && (
        <div style={{ color: '#fca5a5', fontSize: 12, marginBottom: 10 }}>
          {importErr}
        </div>
      )}

      {/* Tecnica & Via + Volume */}
      <div className="rf-grid-2" style={{ marginBottom: 12 }}>
        <div>
          <label className="rf-label">Tecnica</label>
          <select className="rf-select" value={technique} onChange={(e) => setTechnique(e.target.value)}>
            <option value="Fusion (RM / Eco)">Fusion (RM / Eco)</option>
            <option value="Standard (Eco-guidata)">Standard (Eco-guidata)</option>
          </select>
        </div>
        <div>
          <label className="rf-label">Via di accesso</label>
          <select className="rf-select" value={approach} onChange={(e) => setApproach(e.target.value)}>
            <option value="Transperineale">Transperineale</option>
            <option value="Transrettale">Transrettale</option>
          </select>
        </div>
      </div>

      {/* Anestesia & Profilassi */}
      <div className="rf-grid-2" style={{ marginBottom: 12 }}>
        <div>
          <label className="rf-label">Anestesia eseguita con</label>
          <select className="rf-select" value={anesthesiaType} onChange={(e) => setAnesthesiaType(e.target.value)}>
            {ANESTHESIA_TYPES.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="rf-label">Farmaco / Dose anestetico</label>
          <input
            className="rf-input"
            value={anesthesiaDrug}
            onChange={(e) => setAnesthesiaDrug(e.target.value)}
            placeholder="Es. Lidocaina 2% 10 ml / Naropina"
          />
        </div>
      </div>

      <div className="rf-grid-2" style={{ marginBottom: 12 }}>
        <div>
          <label className="rf-label">Profilassi antibiotica</label>
          <input
            className="rf-input"
            value={prophylaxis}
            onChange={(e) => setProphylaxis(e.target.value)}
          />
        </div>
        <div>
          <label className="rf-label">Volume prostatico (ml)</label>
          <input
            type="number"
            className="rf-input"
            value={prostateVolMl}
            onChange={(e) => setProstateVolMl(e.target.value)}
            placeholder="Es. 45"
          />
        </div>
      </div>

      {/* Testo RMN importato o incollato */}
      <div style={{ marginBottom: 12 }}>
        <label className="rf-label">Sintesi Referto RMN (importato o incollato)</label>
        <textarea
          rows={2}
          className="rf-textarea"
          value={rmnRawText}
          onChange={(e) => setRmnRawText(e.target.value)}
          placeholder="Incolla qui o usa 'Importa Referto RMN'..."
        />
      </div>

      {/* Griglia 12 Settori Prostatici Standard */}
      <div style={{ marginBottom: 14, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          <span className="rf-label" style={{ margin: 0 }}>
            Settori prostatici sistematici ({selectedSectors.length}/12)
          </span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Frustoli/settore:</span>
            <input
              type="number"
              min={1}
              max={4}
              className="rf-input"
              style={{ width: 52, padding: '3px 6px', fontSize: 12 }}
              value={coresPerSector}
              onChange={(e) => setCoresPerSector(e.target.value)}
            />
            <button
              type="button"
              className="rf-btn"
              style={{ padding: '4px 8px', fontSize: 11.5 }}
              onClick={() => setSelectedSectors(SECTORS_12.map((s) => s.id))}
            >
              Tutti 12
            </button>
            <button
              type="button"
              className="rf-btn"
              style={{ padding: '4px 8px', fontSize: 11.5 }}
              onClick={() => setSelectedSectors([])}
            >
              Nessuno
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {SECTORS_12.map((s) => {
            const active = selectedSectors.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSector(s.id)}
                className={`rf-btn ${active ? 'regular-active' : ''}`}
                style={{ fontSize: 11.5, padding: '6px 4px' }}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Target RMN Fusion */}
      <div style={{ paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span className="rf-label" style={{ margin: 0 }}>
            Target Fusion RM/Eco ({targets.length})
          </span>
          <button
            type="button"
            className="rf-btn gold"
            style={{ padding: '5px 10px', fontSize: 12 }}
            onClick={addTarget}
          >
            + Aggiungi Target PI-RADS
          </button>
        </div>

        {targets.map((t, idx) => (
          <div key={t.id} className="rf-cis-row">
            <strong>T{idx + 1}</strong>
            <select
              className="rf-select"
              style={{ width: 'auto', padding: '3px 6px', fontSize: 12 }}
              value={t.pirads}
              onChange={(e) => updateTarget(t.id, { pirads: e.target.value })}
            >
              <option value="3">PI-RADS 3</option>
              <option value="4">PI-RADS 4</option>
              <option value="5">PI-RADS 5</option>
            </select>
            <select
              className="rf-select"
              style={{ width: 'auto', padding: '3px 6px', fontSize: 12 }}
              value={t.zone}
              onChange={(e) => updateTarget(t.id, { zone: e.target.value })}
            >
              <option value="PZ (periferica)">PZ (periferica)</option>
              <option value="TZ (transizione)">TZ (transizione)</option>
              <option value="CZ (centrale)">CZ (centrale)</option>
              <option value="AFS (anteriore)">AFS (anteriore)</option>
            </select>
            <select
              className="rf-select"
              style={{ width: 'auto', padding: '3px 6px', fontSize: 12 }}
              value={t.side}
              onChange={(e) => updateTarget(t.id, { side: e.target.value })}
            >
              <option value="Dx">Dx</option>
              <option value="Sx">Sx</option>
              <option value="Bilaterale">Bilaterale</option>
            </select>
            <select
              className="rf-select"
              style={{ width: 'auto', padding: '3px 6px', fontSize: 12 }}
              value={t.level}
              onChange={(e) => updateTarget(t.id, { level: e.target.value })}
            >
              <option value="Base">Base</option>
              <option value="Media">Media</option>
              <option value="Apice">Apice</option>
            </select>
            <input
              type="number"
              className="rf-input"
              style={{ width: 54, padding: '3px 6px', fontSize: 12 }}
              value={t.sizeMm}
              onChange={(e) => updateTarget(t.id, { sizeMm: e.target.value })}
              title="Diametro mm"
            />
            <span style={{ fontSize: 11.5 }}>mm</span>
            <input
              type="number"
              min={1}
              max={10}
              className="rf-input"
              style={{ width: 46, padding: '3px 6px', fontSize: 12 }}
              value={t.cores}
              onChange={(e) => updateTarget(t.id, { cores: e.target.value })}
              title="Frustoli mirati"
            />
            <span style={{ fontSize: 11.5 }}>frustoli</span>
            <button
              type="button"
              onClick={() => removeTarget(t.id)}
              style={{ marginLeft: 'auto', border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontWeight: 700 }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
