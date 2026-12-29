import React, { useState, useRef, useMemo } from 'react';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import {
  summarizeAnamnesisWithAI,
  extractClinicalParameters,
} from '../engine/aiAnamnesis';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

async function extractTextFromPdf(arrayBuffer) {
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => item.str);
    fullText += strings.join(' ') + '\n';
  }
  return fullText.trim();
}

async function extractTextFromDocx(arrayBuffer) {
  const result = await mammoth.extractRawText({ arrayBuffer });
  return (result.value || '').trim();
}

function normalizeStr(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9\s/.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeDateTokens(dob) {
  const raw = String(dob || '').trim();
  if (!raw) return [];
  const m = raw.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
  if (!m) return [raw];
  const d = m[1].padStart(2, '0');
  const mo = m[2].padStart(2, '0');
  const y = m[3].length === 2 ? `19${m[3]}` : m[3];
  return [
    `${d}/${mo}/${y}`,
    `${d}-${mo}-${y}`,
    `${d}.${mo}.${y}`,
    `${y}-${mo}-${d}`,
    `${Number(d)}/${Number(mo)}/${y}`,
  ];
}

/**
 * Verifica la coerenza tra il documento caricato e i dati del paziente attivo su RefU.
 * Restituisce { status: 'ok' | 'warning' | 'mismatch' | 'unchecked', message: string }
 */
function checkPatientConsistency(extractedText, fileName, patientName, patientDob) {
  const cleanName = normalizeStr(patientName);
  const cleanDob = String(patientDob || '').trim();

  if (!cleanName && !cleanDob) {
    return {
      status: 'unchecked',
      message: 'Inserisci nome/data di nascita paziente per attivare il controllo di coerenza.',
    };
  }

  const haystack = normalizeStr(`${fileName} ${extractedText}`);
  const nameTokens = cleanName
    .split(' ')
    .filter((t) => t.length >= 2 && !['DI', 'DE', 'DA', 'DEL', 'LA', 'LE'].includes(t));

  const matchedTokens = nameTokens.filter((t) => haystack.includes(t));
  const allNameMatched = nameTokens.length > 0 && matchedTokens.length === nameTokens.length;
  const partialNameMatched = matchedTokens.length > 0 && !allNameMatched;

  // Controllo data di nascita
  const dobVariants = normalizeDateTokens(cleanDob);
  const dobMatched =
    dobVariants.length > 0 &&
    dobVariants.some((v) => extractedText.includes(v) || fileName.includes(v));

  // Rileva eventuale data di nascita esplicita nel documento per scovare conflitti
  const docDobMatch = extractedText.match(
    /(?:nat[oa]\s*(?:il|a)?|data\s*di\s*nascita|d\.?\s*n\.?)\s*[:\-]?\s*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i
  );
  const docDobFound = docDobMatch ? docDobMatch[1] : '';
  const dobConflict =
    Boolean(cleanDob && docDobFound) &&
    !dobVariants.some((v) => v === docDobFound);

  // Rileva eventuale intestazione "Paziente: ..." nel documento
  const docPatientMatch = extractedText.match(
    /(?:paziente|assistit[oa]|cognome\s*e\s*nome|sig\.?(?:ra)?)\s*[:\-]\s*([A-ZÀ-Ü][A-Za-zÀ-ü'\s]{2,40})/i
  );
  const docPatientRaw = docPatientMatch ? docPatientMatch[1].trim() : '';

  if (dobConflict) {
    return {
      status: 'mismatch',
      message: `Data di nascita diversa nel documento (${docDobFound} vs ${cleanDob}). Verifica che il file appartenga al paziente corretto!`,
    };
  }

  if (allNameMatched && (dobMatched || !cleanDob)) {
    return {
      status: 'ok',
      message: dobMatched
        ? 'Nome e data di nascita coerenti con il paziente.'
        : 'Nominativo coerente con il paziente.',
    };
  }

  if (allNameMatched && cleanDob && !dobMatched) {
    return {
      status: 'ok',
      message: 'Nominativo coerente (data di nascita non trovata nel testo).',
    };
  }

  if (partialNameMatched || dobMatched) {
    return {
      status: 'warning',
      message: `Corrispondenza parziale (${matchedTokens.join(' ') || cleanDob}). Verifica l'anagrafica del documento.`,
    };
  }

  // Nessun riscontro trovato pur avendo l'anagrafica compilata
  return {
    status: 'mismatch',
    message: docPatientRaw
      ? `Possibile paziente diverso! Nel documento risulta "${docPatientRaw}" invece di "${patientName}".`
      : `Nominativo "${patientName || cleanDob}" non trovato nel documento. Verifica che l'allegato sia del paziente giusto.`,
  };
}

function getStatusBadgeStyle(status) {
  if (status === 'ok') {
    return {
      label: '✓ Coerente',
      bg: 'rgba(34, 197, 94, 0.14)',
      border: 'rgba(34, 197, 94, 0.4)',
      color: '#4ade80',
    };
  }
  if (status === 'mismatch') {
    return {
      label: '⛔ Verifica paziente',
      bg: 'rgba(239, 68, 68, 0.16)',
      border: 'rgba(239, 68, 68, 0.5)',
      color: '#f87171',
    };
  }
  if (status === 'warning') {
    return {
      label: '⚠ Parziale',
      bg: 'rgba(245, 158, 11, 0.16)',
      border: 'rgba(245, 158, 11, 0.45)',
      color: '#fbbf24',
    };
  }
  return {
    label: 'Non verificato',
    bg: 'rgba(148, 163, 184, 0.12)',
    border: 'rgba(148, 163, 184, 0.3)',
    color: 'var(--text-secondary)',
  };
}

export function ClinicalTextImporter({
  onApplyText,
  activeModule,
  patientName = '',
  patientDob = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [attachments, setAttachments] = useState([]); // [{ id, name, text, uploadedAt }]
  const [manualText, setManualText] = useState('');
  const [loadingFile, setLoadingFile] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [alertsPreview, setAlertsPreview] = useState([]);
  const fileInputRef = useRef(null);

  // Rivaluta automaticamente la coerenza se il medico modifica nome/data di nascita dopo aver allegato i file
  const checkedAttachments = useMemo(
    () =>
      attachments.map((att) => ({
        ...att,
        check: checkPatientConsistency(att.text, att.name, patientName, patientDob),
      })),
    [attachments, patientName, patientDob]
  );

  const mismatchList = useMemo(
    () => checkedAttachments.filter((a) => a.check.status === 'mismatch'),
    [checkedAttachments]
  );

  const combinedText = useMemo(() => {
    const parts = attachments.map((a) => `--- Allegato: ${a.name} ---\n${a.text}`);
    if (manualText.trim()) parts.push(manualText.trim());
    return parts.join('\n\n').trim();
  }, [attachments, manualText]);

  const refreshAlerts = async (text) => {
    if (!text) {
      setAlertsPreview([]);
      return;
    }
    try {
      const params = await extractClinicalParameters(text, activeModule);
      setAlertsPreview(params?.alerts || []);
    } catch {
      // ignora
    }
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setError('');
    setLoadingFile(true);

    const newlyAdded = [];
    const errors = [];

    for (const file of files) {
      try {
        const lower = file.name.toLowerCase();
        let extracted = '';

        if (lower.endsWith('.txt')) {
          extracted = await file.text();
        } else if (lower.endsWith('.docx')) {
          const buffer = await file.arrayBuffer();
          extracted = await extractTextFromDocx(buffer);
        } else if (lower.endsWith('.pdf')) {
          const buffer = await file.arrayBuffer();
          extracted = await extractTextFromPdf(buffer);
        } else {
          errors.push(`${file.name}: formato non supportato (usa .pdf, .docx o .txt).`);
          continue;
        }

        if (!extracted) {
          errors.push(`${file.name}: nessun testo leggibile trovato (PDF scansionato?).`);
          continue;
        }

        newlyAdded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          text: extracted,
        });
      } catch {
        errors.push(`${file.name}: errore durante la lettura del file.`);
      }
    }

    if (errors.length) {
      setError(errors.join(' '));
    }

    if (newlyAdded.length) {
      const nextList = [...attachments, ...newlyAdded];
      setAttachments(nextList);
      const nextCombined = [
        ...nextList.map((a) => `--- Allegato: ${a.name} ---\n${a.text}`),
        manualText.trim(),
      ]
        .filter(Boolean)
        .join('\n\n');
      await refreshAlerts(nextCombined);
    }

    setLoadingFile(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveAttachment = async (id) => {
    const nextList = attachments.filter((a) => a.id !== id);
    setAttachments(nextList);
    const nextCombined = [
      ...nextList.map((a) => `--- Allegato: ${a.name} ---\n${a.text}`),
      manualText.trim(),
    ]
      .filter(Boolean)
      .join('\n\n');
    await refreshAlerts(nextCombined);
  };

  const handleExtractAnamnesis = async () => {
    if (!combinedText) return;
    setError('');
    setProcessing(true);
    try {
      const [summary, params] = await Promise.all([
        summarizeAnamnesisWithAI(combinedText, activeModule),
        extractClinicalParameters(combinedText, activeModule),
      ]);
      setAlertsPreview(params?.alerts || []);
      if (summary) {
        onApplyText('anamnesis', summary);
        setIsOpen(false);
      }
    } catch {
      setError('Errore durante l’elaborazione dell’anamnesi.');
    } finally {
      setProcessing(false);
    }
  };

  const applyTo = (targetField) => {
    if (!combinedText) return;
    onApplyText(targetField, combinedText);
    setIsOpen(false);
  };

  const renderAttachmentChips = (compact = false) => {
    if (!checkedAttachments.length) return null;
    return (
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          alignItems: 'center',
          marginTop: compact ? 0 : 4,
          marginBottom: compact ? 0 : 10,
        }}
      >
        {checkedAttachments.map((att) => {
          const badge = getStatusBadgeStyle(att.check.status);
          return (
            <span
              key={att.id}
              title={att.check.message}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 9px',
                borderRadius: 999,
                fontSize: 12,
                background: badge.bg,
                border: `1px solid ${badge.border}`,
                color: 'var(--text-primary, inherit)',
                maxWidth: '100%',
              }}
            >
              <span aria-hidden="true">📎</span>
              <span
                style={{
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: 200,
                }}
              >
                {att.name}
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: badge.color }}>
                {badge.label}
              </span>
              <button
                type="button"
                aria-label={`Rimuovi allegato ${att.name}`}
                onClick={() => handleRemoveAttachment(att.id)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  padding: '0 2px',
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </span>
          );
        })}
      </div>
    );
  };

  if (!isOpen) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 12,
        }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          {checkedAttachments.length > 0 && renderAttachmentChips(true)}
        </div>
        <button
          type="button"
          className="rf-btn"
          onClick={() => setIsOpen(true)}
        >
          {checkedAttachments.length > 0
            ? `Esami allegati (${checkedAttachments.length}) · Gestisci`
            : 'Importa documento (.pdf, .docx, .txt)'}
        </button>
      </div>
    );
  }

  return (
    <section className="rf-card">
      <div className="rf-card-header">
        <div>
          <div className="rf-section-title">Importazione documenti clinici</div>
          <div className="rf-section-sub">
            Carica uno o più file .pdf, .docx o .txt: verifichiamo automaticamente la coerenza con il paziente attivo.
          </div>
        </div>
        <button
          type="button"
          className="rf-btn ghost"
          onClick={() => setIsOpen(false)}
        >
          Chiudi
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: 10,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="rf-btn"
          disabled={loadingFile || processing}
          onClick={() => fileInputRef.current?.click()}
        >
          {loadingFile ? 'Lettura file...' : '+ Allega esami (.pdf, .docx, .txt)'}
        </button>
        {(attachments.length > 0 || manualText) && (
          <button
            type="button"
            className="rf-btn ghost"
            style={{ marginLeft: 'auto', fontSize: 12 }}
            onClick={() => {
              setAttachments([]);
              setManualText('');
              setError('');
              setAlertsPreview([]);
            }}
          >
            Svuota tutto
          </button>
        )}
      </div>

      {/* CHIP ALLEGATI STILE MAIL */}
      {renderAttachmentChips(false)}

      {/* ALERT ROSSO SE UNO O PIÙ ALLEGATI NON COINCIDONO COL PAZIENTE */}
      {mismatchList.length > 0 && (
        <div
          style={{
            padding: '9px 12px',
            borderRadius: 8,
            background: 'rgba(239, 68, 68, 0.14)',
            border: '1px solid rgba(239, 68, 68, 0.5)',
            color: '#fca5a5',
            fontSize: 12,
            marginBottom: 10,
          }}
        >
          <strong style={{ display: 'block', marginBottom: 4 }}>
            ⛔ Attenzione — possibile errore di paziente negli allegati:
          </strong>
          {mismatchList.map((a) => (
            <div key={a.id}>
              <strong>{a.name}:</strong> {a.check.message}
            </div>
          ))}
        </div>
      )}

      {alertsPreview.length > 0 && (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid var(--border-subtle)',
            background: 'var(--surface-elevated, rgba(255,255,255,0.03))',
            marginBottom: 10,
            fontSize: 12,
          }}
        >
          <strong style={{ display: 'block', marginBottom: 4 }}>
            Parametri / alert rilevati dai documenti:
          </strong>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {alertsPreview.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '8px 10px',
            borderRadius: 8,
            background: 'var(--accent-red-soft)',
            border: '1px solid rgba(220, 38, 38, 0.35)',
            color: '#ef4444',
            fontSize: 12,
            marginBottom: 10,
          }}
        >
          {error}
        </div>
      )}

      <label className="rf-label">Testo libero aggiuntivo (opzionale)</label>
      <textarea
        rows={4}
        className="rf-textarea"
        placeholder="Incolla qui eventuali referti o note testuali non presenti negli allegati..."
        value={manualText}
        onChange={(e) => setManualText(e.target.value)}
        style={{ marginBottom: 12 }}
      />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="rf-btn primary"
          disabled={!combinedText || processing}
          onClick={handleExtractAnamnesis}
        >
          {processing ? 'Estrazione in corso...' : 'Estrai anamnesi'}
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!combinedText || processing}
          onClick={() => applyTo('anamnesis')}
        >
          Incolla in anamnesi
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!combinedText || processing}
          onClick={() => applyTo('bladderNotes')}
        >
          Invia in descrizione
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!combinedText || processing}
          onClick={() => applyTo('conclusions')}
        >
          Invia in conclusioni
        </button>
      </div>
    </section>
  );
}
