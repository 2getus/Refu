// src/engine/aiAnamnesis.js
// Anamnesi clinica COMPLETA con hot spot dedicati sui problemi urologici (stile XWAY).
// Usa Gemini se VITE_GEMINI_API_KEY è configurata; altrimenti fallback locale strutturato.

function localExtractAnamnesis(rawText = '') {
  const text = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';

  const sections = [];

  // 1. Indicazione / Sintomi principali
  const symptoms = [];
  if (/macroematuria/i.test(text)) symptoms.push('macroematuria');
  if (/microematuria/i.test(text)) symptoms.push('microematuria');
  if (/ematuria/i.test(text) && symptoms.length === 0) symptoms.push('ematuria');
  if (/disuria/i.test(text)) symptoms.push('disuria');
  if (/pollachiuria/i.test(text)) symptoms.push('pollachiuria');
  if (/nicturia/i.test(text)) symptoms.push('nicturia');
  if (/urgenza/i.test(text)) symptoms.push('urgenza minzionale');
  if (/stranguria/i.test(text)) symptoms.push('stranguria');
  if (/ritenzione\s+urinaria|rau\b/i.test(text)) symptoms.push('ritenzione urinaria');
  if (/luts/i.test(text)) symptoms.push('LUTS');
  if (/colica\s+renale/i.test(text)) symptoms.push('colica renale');
  if (/follow[\s-]?up|controllo\s+post/i.test(text)) symptoms.push('controllo di follow-up');
  if (symptoms.length > 0) {
    sections.push(`• Motivo / Sintomi: ${symptoms.join(', ')}.`);
  }

  // 2. Hot Spot Urologici (oncologia, chirurgia, endoscopia, citologie, instillazioni)
  const uro = [];
  const turbMatches = text.match(/(?:TURB|TURBT|TURP|cistoscopi[ae]|ureteroscopi[ae]|prostatectomi[ae]|nefrectomi[ae]|nefroureterectomi[ae])[^.;\n]{0,90}/gi);
  if (turbMatches) uro.push(...turbMatches.map((m) => m.trim()));

  const histMatches = text.match(/(?:pTa|pT1|pT2|pT3|pT4|CIS|G[1-3]|HG|LG|high\s*grade|low\s*grade|carcinoma|neoplasi[ae]\s+vescical[ei]|neoplasi[ae]\s+urotelial[ei]|prostatic[ao])[^.;\n]{0,80}/gi);
  if (histMatches) uro.push(...histMatches.map((m) => m.trim()));

  const bcgMatches = text.match(/(?:BCG|mitomicina|epirubicina|gemcitabina|instillazion[ie])[^.;\n]{0,80}/gi);
  if (bcgMatches) uro.push(...bcgMatches.map((m) => m.trim()));

  const cytoMatches = text.match(/(?:citologi[ae]\s+urinari[ae]|paris)[^.;\n]{0,80}/gi);
  if (cytoMatches) uro.push(...cytoMatches.map((m) => m.trim()));

  const uniqueUro = [...new Set(uro)];
  if (uniqueUro.length > 0) {
    sections.push(`• Hot spot urologici: ${uniqueUro.join('; ')}.`);
  }

  // 3. Imaging ed esami di laboratorio
  const imaging = [];
  const imgMatches = text.match(/(?:eco(?:grafia)?|tc|tac|rm|rmn|uro[\s-]?tc|urinocoltura|psa|creatinin[ae]|egfr)[^.;\n]{0,90}/gi);
  if (imgMatches) imaging.push(...imgMatches.map((m) => m.trim()));
  if (imaging.length > 0) {
    sections.push(`• Esami / Imaging: ${[...new Set(imaging)].join('; ')}.`);
  }

  // 4. Terapie rilevanti e allergie
  const meds = [];
  if (/(warfarin|coumadin|sintrom|nao|doac|apixaban|eliquis|rivaroxaban|xarelto|edoxaban|lixiana|dabigatran|pradaxa)/i.test(text)) {
    meds.push('terapia anticoagulante');
  }
  if (/(cardioaspirina|aspirina|asa|clopidogrel|plavix|ticagrelor|brilique|antiaggregante)/i.test(text)) {
    meds.push('terapia antiaggregante');
  }
  if (/(tamsulosina|omnic|alfuzosina|silodosina|dutasteride|finasteride|avodart|proscar)/i.test(text)) {
    meds.push('terapia per IPB/LUTS');
  }
  if (meds.length > 0) {
    sections.push(`• Terapie rilevanti: ${meds.join(', ')}.`);
  }

  const allergyMatch = text.match(/allergi[ae]\s*(?:a|ad|:)?\s*([^.;\n]{3,80})/i);
  if (allergyMatch) {
    sections.push(`• Allergie: ${allergyMatch[1].trim()}.`);
  }

  // 5. Comorbidità e fattori di rischio
  const risk = [];
  if (/ex[\s-]?fumator[ie]/i.test(text)) risk.push('ex-fumatore');
  else if (/fumator[ie]|tabagism/i.test(text)) risk.push('fumatore');
  if (/diabet/i.test(text)) risk.push('diabete');
  if (/ipertension|ipa\b/i.test(text)) risk.push('ipertensione arteriosa');
  if (/irc\b|insufficienza\s+renale/i.test(text)) risk.push('IRC');
  if (/cardiopati|fibrillazione\s+atriale|\bfa\b/i.test(text)) risk.push('cardiopatia / FA');
  if (risk.length > 0) {
    sections.push(`• Comorbidità / FR: ${risk.join(', ')}.`);
  }

  // Mantiene comunque il testo completo a seguire se ci sono dettagli extra
  if (sections.length === 0) {
    return text;
  }

  return `${sections.join('\n')}\n\nNote anamnestiche estese: ${text}`;
}

export async function summarizeAnamnesisWithAI(rawText = '') {
  const cleanText = String(rawText || '').trim();
  if (!cleanText) return '';

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return localExtractAnamnesis(cleanText);
  }

  const prompt = `Sei un medico urologo esperto. Leggi il seguente testo clinico grezzo (estratto da PDF/Word/TXT o appunti) e redigi un'ANAMNESI CLINICA COMPLETA, accurata e ben strutturata in italiano, SENZA omettere dati clinicamente rilevanti.

Organizzala con questi hot spot sui problemi urologici (includi solo le voci effettivamente presenti nel testo, senza inventare nulla):
- Motivo dell'esame / Sintomi:
- Hot spot urologici (precedenti interventi/TURB/endoscopie, istologie con stadio/grado/CIS, instillazioni BCG/chemioterapia endovescicale, citologie urinarie, cateterismi, litiasi, stenosi, PSA):
- Esami ed Imaging rilevanti (eco, TC/Uro-TC, RM, urinocolture, creatinina/eGFR):
- Terapie rilevanti (anticoagulanti, antiaggreganti, farmaci urologici) e Allergie:
- Comorbidità e fattori di rischio (fumo, esposizioni, diabete, IRC, cardiopatie, altro):

Stile: completo ma ordinato e leggibile in referto clinico (niente frasi introduttive o commenti meta).

Testo da analizzare:
"""
${cleanText.slice(0, 12000)}
"""`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 700 },
        }),
      }
    );

    if (!res.ok) {
      return localExtractAnamnesis(cleanText);
    }

    const json = await res.json();
    const out = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return out || localExtractAnamnesis(cleanText);
  } catch {
    return localExtractAnamnesis(cleanText);
  }
}
