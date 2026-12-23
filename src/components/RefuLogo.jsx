import React from 'react';

export function RefuLogo({ height = 34 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 148 44"
      height={height}
      style={{ display: 'block' }}
      aria-label="RefU"
    >
      {/* Lettere RefU in rosso clinico */}
      <text
        x="0"
        y="34"
        fill="#dc2626"
        fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontWeight="900"
        fontSize="36"
        letterSpacing="-1.5"
      >
        RefU
      </text>
      {/* Punta di stilografica gialla integrata nella parte finale della lettera R */}
      <g transform="translate(17.5, 22.5) rotate(24)">
        <polygon
          points="0,0 7,3.2 2,13 -2,9.5"
          fill="#facc15"
          stroke="#ca8a04"
          strokeWidth="0.6"
        />
        <line x1="0" y1="0" x2="0" y2="9.5" stroke="#18181b" strokeWidth="0.8" />
        <circle cx="0" cy="4.2" r="0.9" fill="#18181b" />
      </g>
    </svg>
  );
}

export function getRefuLogoSvgString(height = 28) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 148 44" height="${height}" style="display:block;">
    <text x="0" y="34" fill="#dc2626" font-family="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="36" letter-spacing="-1.5">RefU</text>
    <g transform="translate(17.5, 22.5) rotate(24)">
      <polygon points="0,0 7,3.2 2,13 -2,9.5" fill="#facc15" stroke="#ca8a04" stroke-width="0.6" />
      <line x1="0" y1="0" x2="0" y2="9.5" stroke="#18181b" stroke-width="0.8" />
      <circle cx="0" cy="4.2" r="0.9" fill="#18181b" />
    </g>
  </svg>`;
}
