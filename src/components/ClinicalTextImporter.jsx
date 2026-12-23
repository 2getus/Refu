import React, { useState, useRef } from 'react';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import { summarizeAnamnesisWithAI } from '../engine/aiAnamnesis';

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
  const [summarizing, setSummarizing] = useState(false);
  const [error, setError] = useState('');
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
        setError('Nessun testo leggibile trovato (se è un PDF scansionato serve OCR o incolla il testo).');
      } else {
        setRawText((prev) => (prev ? `${prev}\n\n${extracted}` : extracted));
      }
    } catch {
      setError('Errore durante la lettura del file. Riprova o incolla il testo manualmente.');
    } finally {
      setLoadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExtractAnamnesisAI = async () => {
    if (!rawText.trim()) return;
    setError('');
    setSummarizing(true);
    try {
      const summary = await summarizeAnamnesisWithAI(rawText.trim(), activeModule);
      if (summary) {
        onApplyText('anamnesis', summary);
        setIsOpen(false);
      }
    } catch {
      setError('Errore durante la sintesi AI dell’anamnesi.');
    } finally {
      setSummarizing(false);
    }
  };

  const applyTo = (targetField) => {
    if (!rawText.trim()) return;
    onApplyText(targetField, rawText.trim());
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
        <button
          type="button"
          className="rf-btn gold"
          onClick={() => setIsOpen(true)}
        >
          📥 Importa PDF / Word / TXT o Campo libero
        </button>
      </div>
    );
  }

  return (
    <section
      className="rf-card"
      style={{ borderColor: 'rgba(250, 204, 21, 0.45)' }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          marginBottom: 10,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--accent-gold)' }}>
            Importazione rapida & Sintesi AI Anamnesi (stile XWAY)
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Carica <strong>.pdf</strong>, <strong>.docx</strong>, <strong>.txt</strong> o incolla testo libero, poi clicca <strong>Estrai Anamnesi (AI)</strong>.
          </div>
        </div>
        <button
          type="button"
          className="rf-btn"
          style={{ padding: '5px 10px', fontSize: 12 }}
          onClick={() => setIsOpen(false)}
        >
          Chiudi
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="rf-btn gold"
          disabled={loadingFile || summarizing}
          onClick={() => fileInputRef.current?.click()}
        >
          {loadingFile ? 'Lettura file...' : '📄 Scegli file PDF / Word / TXT'}
        </button>
        {fileName && (
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            File: <strong>{fileName}</strong>
          </span>
        )}
        {rawText && (
          <button
            type="button"
            className="rf-btn"
            style={{ marginLeft: 'auto', fontSize: 11.5, padding: '5px 9px' }}
            onClick={() => {
              setRawText('');
              setFileName('');
              setError('');
            }}
          >
            Svuota
          </button>
        )}
      </div>

      {error && (
        <div
          style={{
            padding: '8px 10px',
            borderRadius: 8,
            background: 'var(--accent-red-soft)',
            border: '1px solid rgba(220, 38, 38, 0.45)',
            color: '#fca5a5',
            fontSize: 12,
            marginBottom: 10,
          }}
        >
          {error}
        </div>
      )}

      <label className="rf-label">Testo importato / Campo libero</label>
      <textarea
        rows={5}
        className="rf-textarea"
        placeholder="Incolla qui referti precedenti, anamnesi, esiti istologici o appunti clinici..."
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        style={{ marginBottom: 10, lineHeight: 1.45 }}
      />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="rf-btn primary-red"
          disabled={!rawText.trim() || summarizing}
          onClick={handleExtractAnamnesisAI}
        >
          {summarizing ? 'Sintesi AI in corso...' : '✨ Estrai Anamnesi (AI)'}
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!rawText.trim() || summarizing}
          onClick={() => applyTo('anamnesis')}
        >
          → Incolla grezzo in Anamnesi
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!rawText.trim() || summarizing}
          onClick={() => applyTo('bladderNotes')}
        >
          → Invia in Descrizione / Vescica
        </button>
        <button
          type="button"
          className="rf-btn"
          disabled={!rawText.trim() || summarizing}
          onClick={() => applyTo('conclusions')}
        >
          → Invia in Conclusioni
        </button>
      </div>
    </section>
  );
}
