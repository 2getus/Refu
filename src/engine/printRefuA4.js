// src/engine/printRefuA4.js
// Generatore PDF singola pagina A4 per RefU (1 colonna se regolare/senza mappa,
// 2 colonne con mappa vescicale se modulo con interactivePanel === 'bladder_map' in modalità 'altered').

import { getRefuLogoSvgString } from '../components/RefuLogo';
import { renderBladderMapSvgString } from '../components/BladderMapSvg';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

export function printRefuReportA4({ activeModule, reportData }) {
  const data = reportData || {};
  const hasMapPanel =
    activeModule?.interactivePanel === 'bladder_map' ||
    Boolean(activeModule?.hasBladderMap);
  const showBladderMap = hasMapPanel && data.mode === 'altered';
  const today = new Date().toLocaleDateString('it-IT');
  const logoSvg = getRefuLogoSvgString(28);

  const docTitle =
    activeModule?.label || activeModule?.title || 'Referto Specialistico';
  const docSubtitle = activeModule?.badge || activeModule?.subtitle || '';

  const bladderSvg = showBladderMap
    ? renderBladderMapSvgString({
        lesions: data.lesions || [],
        cisAreas: data.cisAreas || [],
        rightOrificeAltered: Boolean(data.rightOrificeAltered),
        leftOrificeAltered: Boolean(data.leftOrificeAltered),
        width: 230,
      })
    : '';

  const html = `<!doctype html>
<html lang="it">
<head>
  <meta charset="UTF-8" />
  <title>RefU — ${escapeHtml(docTitle)} ${escapeHtml(data.patientName || '')}</title>
  <style>
    @page { size: A4 portrait; margin: 13mm 14mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif;
      color: #18181b;
      font-size: 11.5px;
      line-height: 1.48;
      background: #ffffff;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #18181b;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .doc-title {
      font-size: 14px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      text-align: right;
    }
    .doc-sub {
      font-size: 10px;
      color: #52525b;
      text-align: right;
      margin-top: 2px;
    }
    .patient-box {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 10px;
      border: 1px solid #d4d4d8;
      background: #fafafa;
      padding: 8px 12px;
      border-radius: 6px;
      margin-bottom: 12px;
    }
    .kicker {
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #52525b;
    }
    .val { font-size: 12px; font-weight: 700; margin-top: 1px; }
    .section { margin-bottom: 11px; }
    .section-title {
      font-size: 10.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #18181b;
      padding-bottom: 3px;
      margin-bottom: 5px;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1.35fr 0.95fr;
      gap: 16px;
      align-items: start;
      margin-bottom: 12px;
    }
    .map-card {
      border: 1px solid #d4d4d8;
      border-radius: 6px;
      padding: 8px;
      text-align: center;
      background: #ffffff;
    }
    .map-caption { font-size: 9px; color: #52525b; margin-top: 4px; }
    .callout {
      border: 1px solid #d4d4d8;
      border-left: 3px solid #dc2626;
      background: #fafafa;
      padding: 8px 11px;
      border-radius: 4px;
      margin-bottom: 10px;
    }
    .footer {
      margin-top: 22px;
      padding-top: 8px;
      border-top: 1px solid #a1a1aa;
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      color: #52525b;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>${logoSvg}</div>
    <div>
      <div class="doc-title">${escapeHtml(docTitle)}</div>
      <div class="doc-sub">${escapeHtml(docSubtitle)}</div>
    </div>
  </div>

  <div class="patient-box">
    <div>
      <div class="kicker">Paziente</div>
      <div class="val">${escapeHtml(data.patientName || '—')}</div>
    </div>
    <div>
      <div class="kicker">Data di nascita</div>
      <div class="val">${escapeHtml(data.patientDob || '—')}</div>
    </div>
    <div>
      <div class="kicker">Data esame</div>
      <div class="val">${escapeHtml(data.examDate || today)}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Anamnesi ed Indicazione</div>
    <div>${escapeHtml(data.anamnesis || '—')}</div>
  </div>

  ${
    showBladderMap
      ? `<div class="two-col">
          <div class="section" style="margin-bottom:0;">
            <div class="section-title">Descrizione Endoscopica</div>
            <div style="text-align:justify;white-space:pre-line;">${escapeHtml(data.refinedDescription || '')}</div>
          </div>
          <div class="map-card">
            <div class="kicker" style="margin-bottom:4px;">Mappa Vescicale Proporzionale</div>
            ${bladderSvg}
            <div class="map-caption">Scala reale diametri • Rosso: neoformazione • Giallo: sospetto CIS/NBI</div>
          </div>
        </div>`
      : `<div class="section">
          <div class="section-title">Descrizione / Obiettività</div>
          <div style="text-align:justify;white-space:pre-line;">${escapeHtml(data.refinedDescription || '')}</div>
        </div>`
  }

  <div class="callout">
    <div class="section-title" style="border:none;margin-bottom:2px;padding:0;">Conclusioni</div>
    <div style="white-space:pre-line;"><strong>${escapeHtml(data.refinedConclusions || '')}</strong></div>
  </div>

  <div class="section">
    <div class="section-title">Indicazioni ed Iter Successivo</div>
    <div style="white-space:pre-line;">${escapeHtml(data.refinedIndications || '')}</div>
  </div>

  <div class="footer">
    <span>RefU — Sistema di Refertazione Clinica • Stampato il ${escapeHtml(today)}</span>
    <span>Firma dello Specialista: ____________________________</span>
  </div>

  <script>window.onload = function() { window.focus(); window.print(); };</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=960');
  if (!win) {
    window.alert('Abilita i popup per esportare il PDF A4.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
