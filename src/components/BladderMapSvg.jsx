import React from 'react';

export const BLADDER_ZONES = [
  { id: 'cupola', label: 'Cupola', cx: 150, cy: 48 },
  { id: 'parete_posteriore', label: 'Parete posteriore', cx: 150, cy: 112 },
  { id: 'parete_laterale_dx', label: 'Parete laterale destra', cx: 74, cy: 122 },
  { id: 'parete_laterale_sx', label: 'Parete laterale sinistra', cx: 226, cy: 122 },
  { id: 'trigono', label: 'Trigono', cx: 150, cy: 172 },
  { id: 'collo_vescicale', label: 'Collo vescicale', cx: 150, cy: 214 },
];

// Scala lineare: 1 mm = 1.45 px di diametro -> r = (mm * 1.45) / 2
// Esempio: 5 mm -> r = 3.6 px | 20 mm -> r = 14.5 px (4x diametro)
export function diameterMmToRadiusPx(mm) {
  const safeMm = Math.max(2, Math.min(60, Number(mm) || 5));
  return (safeMm * 1.45) / 2;
}

export function getBladderZoneById(zoneId) {
  return BLADDER_ZONES.find((z) => z.id === zoneId) || BLADDER_ZONES[1];
}

export function BladderMapSvg({
  selectedZoneId = '',
  onSelectZone,
  lesions = [],
  cisAreas = [],
  rightOrificeAltered = false,
  leftOrificeAltered = false,
  width = 280,
}) {
  const renderLesions = () =>
    lesions.map((les, idx) => {
      const zone = getBladderZoneById(les.zoneId);
      const r = diameterMmToRadiusPx(les.sizeMm);
      const offsetX = idx > 0 ? (idx % 2 === 0 ? -1 : 1) * 10 : 0;
      const offsetY = idx > 0 ? idx * 6 : 0;
      return (
        <g key={les.id || idx}>
          <circle
            cx={zone.cx + offsetX}
            cy={zone.cy + offsetY}
            r={r}
            fill={les.aspect === 'sessile' ? '#b91c1c' : '#ef4444'}
            fillOpacity="0.82"
            stroke="#7f1d1d"
            strokeWidth="1.5"
          />
          <text
            x={zone.cx + offsetX}
            y={zone.cy + offsetY + r + 10}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#7f1d1d"
          >
            {les.sizeMm >= 10
              ? `${(les.sizeMm / 10).toFixed(1).replace('.0', '')} cm`
              : `${les.sizeMm} mm`}
          </text>
        </g>
      );
    });

  const renderCis = () =>
    cisAreas.map((area, idx) => {
      const zone = getBladderZoneById(area.zoneId);
      const rx = Math.max(10, (Number(area.sizeMm) || 12) * 0.85);
      const ry = Math.max(7, rx * 0.65);
      return (
        <g key={area.id || idx}>
          <ellipse
            cx={zone.cx}
            cy={zone.cy}
            rx={rx}
            ry={ry}
            fill="#facc15"
            fillOpacity="0.38"
            stroke="#d97706"
            strokeWidth="1.6"
            strokeDasharray="4 2"
          />
          <text
            x={zone.cx}
            y={zone.cy + 3}
            textAnchor="middle"
            fontSize="8"
            fontWeight="800"
            fill="#92400e"
          >
            CIS/NBI
          </text>
        </g>
      );
    });

  const zoneFill = (id) => (selectedZoneId === id ? '#fee2e2' : '#fafafa');

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 300 245"
      width={width}
      style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
    >
      {/* Contorno vescica aperta anteriormente */}
      <path
        d="M150,18 C85,18 32,62 32,124 C32,174 72,208 122,220 L122,236 L178,236 L178,220 C228,208 268,174 268,124 C268,62 215,18 150,18 Z"
        fill="#ffffff"
        stroke="#18181b"
        strokeWidth="2"
      />

      {/* Sezioni cliccabili */}
      <path
        d="M84,48 C108,28 192,28 216,48 L190,82 L110,82 Z"
        fill={zoneFill('cupola')}
        stroke="#a1a1aa"
        strokeWidth="1"
        style={{ cursor: onSelectZone ? 'pointer' : 'default' }}
        onClick={() => onSelectZone && onSelectZone('cupola')}
      />
      <path
        d="M110,82 L190,82 L190,152 L110,152 Z"
        fill={zoneFill('parete_posteriore')}
        stroke="#a1a1aa"
        strokeWidth="1"
        style={{ cursor: onSelectZone ? 'pointer' : 'default' }}
        onClick={() => onSelectZone && onSelectZone('parete_posteriore')}
      />
      <path
        d="M84,48 L110,82 L110,152 L82,188 C48,168 38,144 38,124 C38,90 56,64 84,48 Z"
        fill={zoneFill('parete_laterale_dx')}
        stroke="#a1a1aa"
        strokeWidth="1"
        style={{ cursor: onSelectZone ? 'pointer' : 'default' }}
        onClick={() => onSelectZone && onSelectZone('parete_laterale_dx')}
      />
      <path
        d="M216,48 L190,82 L190,152 L218,188 C252,168 262,144 262,124 C262,90 244,64 216,48 Z"
        fill={zoneFill('parete_laterale_sx')}
        stroke="#a1a1aa"
        strokeWidth="1"
        style={{ cursor: onSelectZone ? 'pointer' : 'default' }}
        onClick={() => onSelectZone && onSelectZone('parete_laterale_sx')}
      />
      <path
        d="M110,152 L190,152 L176,198 L124,198 Z"
        fill={zoneFill('trigono')}
        stroke="#a1a1aa"
        strokeWidth="1"
        style={{ cursor: onSelectZone ? 'pointer' : 'default' }}
        onClick={() => onSelectZone && onSelectZone('trigono')}
      />
      <rect
        x="124"
        y="198"
        width="52"
        height="34"
        fill={zoneFill('collo_vescicale')}
        stroke="#a1a1aa"
        strokeWidth="1"
        style={{ cursor: onSelectZone ? 'pointer' : 'default' }}
        onClick={() => onSelectZone && onSelectZone('collo_vescicale')}
      />

      {/* Etichette anatomiche discrete */}
      <text x="150" y="54" textAnchor="middle" fontSize="9" fill="#52525b" fontWeight="700">
        Cupola
      </text>
      <text x="150" y="102" textAnchor="middle" fontSize="8.5" fill="#52525b">
        P. Posteriore
      </text>
      <text x="64" y="122" textAnchor="middle" fontSize="8.5" fill="#52525b" transform="rotate(-90 64 122)">
        Lat. Destra
      </text>
      <text x="236" y="122" textAnchor="middle" fontSize="8.5" fill="#52525b" transform="rotate(90 236 122)">
        Lat. Sinistra
      </text>
      <text x="150" y="176" textAnchor="middle" fontSize="8.5" fill="#52525b">
        Trigono
      </text>
      <text x="150" y="217" textAnchor="middle" fontSize="8" fill="#52525b" fontWeight="700">
        Collo
      </text>

      {/* Osti ureterali (Dx a sinistra dell'osservatore, Sx a destra) */}
      <circle cx="122" cy="164" r="4" fill={rightOrificeAltered ? '#dc2626' : '#18181b'} />
      <text
        x="122"
        y="156"
        textAnchor="middle"
        fontSize="7.5"
        fill={rightOrificeAltered ? '#dc2626' : '#52525b'}
        fontWeight="700"
      >
        ODx
      </text>
      <circle cx="178" cy="164" r="4" fill={leftOrificeAltered ? '#dc2626' : '#18181b'} />
      <text
        x="178"
        y="156"
        textAnchor="middle"
        fontSize="7.5"
        fill={leftOrificeAltered ? '#dc2626' : '#52525b'}
        fontWeight="700"
      >
        OSx
      </text>

      {renderCis()}
      {renderLesions()}
    </svg>
  );
}

// Versione stringa SVG pura per l'export PDF A4
export function renderBladderMapSvgString({
  lesions = [],
  cisAreas = [],
  rightOrificeAltered = false,
  leftOrificeAltered = false,
  width = 235,
}) {
  const lesionsMarkup = lesions
    .map((les, idx) => {
      const zone = getBladderZoneById(les.zoneId);
      const r = diameterMmToRadiusPx(les.sizeMm);
      const offsetX = idx > 0 ? (idx % 2 === 0 ? -1 : 1) * 10 : 0;
      const offsetY = idx > 0 ? idx * 6 : 0;
      const label =
        les.sizeMm >= 10
          ? `${(les.sizeMm / 10).toFixed(1).replace('.0', '')} cm`
          : `${les.sizeMm} mm`;
      return `<circle cx="${zone.cx + offsetX}" cy="${zone.cy + offsetY}" r="${r.toFixed(1)}" fill="${les.aspect === 'sessile' ? '#b91c1c' : '#ef4444'}" fill-opacity="0.82" stroke="#7f1d1d" stroke-width="1.5" />
      <text x="${zone.cx + offsetX}" y="${(zone.cy + offsetY + r + 10).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#7f1d1d">${label}</text>`;
    })
    .join('');

  const cisMarkup = cisAreas
    .map((area) => {
      const zone = getBladderZoneById(area.zoneId);
      const rx = Math.max(10, (Number(area.sizeMm) || 12) * 0.85);
      const ry = Math.max(7, rx * 0.65);
      return `<ellipse cx="${zone.cx}" cy="${zone.cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#facc15" fill-opacity="0.38" stroke="#d97706" stroke-width="1.6" stroke-dasharray="4 2" />
      <text x="${zone.cx}" y="${zone.cy + 3}" text-anchor="middle" font-size="8" font-weight="800" fill="#92400e">CIS/NBI</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 245" width="${width}" style="display:block;max-width:100%;height:auto;">
    <path d="M150,18 C85,18 32,62 32,124 C32,174 72,208 122,220 L122,236 L178,236 L178,220 C228,208 268,174 268,124 C268,62 215,18 150,18 Z" fill="#ffffff" stroke="#18181b" stroke-width="2" />
    <path d="M84,48 C108,28 192,28 216,48 L190,82 L110,82 Z" fill="#fafafa" stroke="#a1a1aa" stroke-width="1" />
    <path d="M110,82 L190,82 L190,152 L110,152 Z" fill="#fafafa" stroke="#a1a1aa" stroke-width="1" />
    <path d="M84,48 L110,82 L110,152 L82,188 C48,168 38,144 38,124 C38,90 56,64 84,48 Z" fill="#fafafa" stroke="#a1a1aa" stroke-width="1" />
    <path d="M216,48 L190,82 L190,152 L218,188 C252,168 262,144 262,124 C262,90 244,64 216,48 Z" fill="#fafafa" stroke="#a1a1aa" stroke-width="1" />
    <path d="M110,152 L190,152 L176,198 L124,198 Z" fill="#fafafa" stroke="#a1a1aa" stroke-width="1" />
    <rect x="124" y="198" width="52" height="34" fill="#fafafa" stroke="#a1a1aa" stroke-width="1" />
    <text x="150" y="54" text-anchor="middle" font-size="9" fill="#52525b" font-weight="700">Cupola</text>
    <text x="150" y="102" text-anchor="middle" font-size="8.5" fill="#52525b">P. Posteriore</text>
    <text x="64" y="122" text-anchor="middle" font-size="8.5" fill="#52525b" transform="rotate(-90 64 122)">Lat. Destra</text>
    <text x="236" y="122" text-anchor="middle" font-size="8.5" fill="#52525b" transform="rotate(90 236 122)">Lat. Sinistra</text>
    <text x="150" y="176" text-anchor="middle" font-size="8.5" fill="#52525b">Trigono</text>
    <text x="150" y="217" text-anchor="middle" font-size="8" fill="#52525b" font-weight="700">Collo</text>
    <circle cx="122" cy="164" r="4" fill="${rightOrificeAltered ? '#dc2626' : '#18181b'}" />
    <text x="122" y="156" text-anchor="middle" font-size="7.5" fill="${rightOrificeAltered ? '#dc2626' : '#52525b'}" font-weight="700">ODx</text>
    <circle cx="178" cy="164" r="4" fill="${leftOrificeAltered ? '#dc2626' : '#18181b'}" />
    <text x="178" y="156" text-anchor="middle" font-size="7.5" fill="${leftOrificeAltered ? '#dc2626' : '#52525b'}" font-weight="700">OSx</text>
    ${cisMarkup}
    ${lesionsMarkup}
  </svg>`;
}
