import React, { useState, useRef } from 'react';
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

export function ClinicalTextImporter({ onApplyText, activeModule }) {
  const [isOpen, setIsOpen] = useState(false);
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const [loadingFile, setLoadingFile] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [alertsPreview, setAlertsPreview] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setLoadingFile(true);
    setFileName(file.name);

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
        setError('Formato non supportato. Usa file .pdf, .docx o .txt.');
        setLoadingFile(false);
        return;
      }

      if (!extracted) {
        setError('Nessun testo leggibile trovato nel documento.');
      } else {
        const combined = rawText ? `${rawText}\n\n${extracted}` : extracted;
        setRawText(combined);
        const params = await extractClinicalParameters(combined, activeModule);
        setAlertsPreview(params?.alerts || []);
      }
    } catch {
      setError('Errore durante la lettura del file. Riprova o incolla il testo manualmente.');
    } finally {
      setLoadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExtractAnamnesis = async () => {
    if (!rawText.trim()) return;
    setError('');
    setProcessing(true);
    try {
      const [summary, params] = await Promise.all([
        summarizeAnamnesisWithAI(rawText.trim(), activeModule),
        extractClinicalParameters(rawText.trim(), activeModule),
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
    if (!rawText.trim()) return;
    onApplyText(targetField, rawText.trim());
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button
          type="button"
          className="rf-btn"
          onClick={() => setIsOpen(true)}
        >
          Importa documento (.pdf, .docx, .txt)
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
            Carica un file .pdf, .docx o .txt oppure incolla testo libero per estrarre anamnesi e parametri da tenere presenti.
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

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
        <input
          ref={fileInputRef}
          type="file"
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
          {loadingFile ? 'Lettura file...' : 'Scegli file'}
        </button>
        {fileName && (
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {fileName}
          </span>
        )}
        {rawText && (
          <button
            type="button"
            className="rf-btn ghost"
            style={{ marginLeft: 'auto', fontSize: 12 }}
            onClick={() => {
              setRawText('');
              setFileName('');
              setError('');
              setAlertsPreview([]);
            }}
          >
            Svuota
          </button>
        )}
      </div>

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

      <label className="rf-label">Testo importato</label>
      <textarea
        rows={5}
        className="rf-textarea"
        placeholder="Incolla qui referti precedenti, anamnesi o esiti istologici..."
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        style={{ marginBottom: 12 }}
      />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="rf-btn primary"
          disabled={!rawText.trim() || processing}
          onClick={handleExtractAnamnesis}
        >
          {processing ? 'Estrazione in corso...' : 'Estrai anamnesi'}
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!rawText.trim() || processing}
          onClick={() => applyTo('anamnesis')}
        >
          Incolla in anamnesi
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!rawText.trim() || processing}
          onClick={() => applyTo('bladderNotes')}
        >
          Invia in descrizione
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!rawText.trim() || processing}
          onClick={() => applyTo('conclusions')}
        >
          Invia in conclusioni
        </button>
      </div>
    </section>
  );
}
