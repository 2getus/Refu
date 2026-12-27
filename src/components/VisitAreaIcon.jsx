// src/components/VisitAreaIcon.jsx
// Icone vettoriali SVG minimaliste in stile RefU / XWAY.

import React from 'react';

export function VisitAreaIcon({ iconId, size = 20, active = false }) {
  const strokeColor = active ? 'var(--accent-gold, #facc15)' : 'currentColor';
  const accentGold = 'var(--accent-gold, #facc15)';
  const accentRed = 'var(--accent-red, #dc2626)';

  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: strokeColor,
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (iconId) {
    case 'ipb':
      // Castagna (prostata / IPB)
      return (
        <svg {...commonProps}>
          {/* Punta superiore della castagna */}
          <path d="M12 3.2c.6 1.2 1.2 2 2.2 2.6" />
          <path d="M12 3.2c-.6 1.2-1.2 2-2.2 2.6" />
          {/* Corpo bombato della castagna */}
          <path d="M12 4.5C7.4 5.5 4.2 9.4 4.2 14c0 3.6 3.2 6.2 7.8 6.2s7.8-2.6 7.8-6.2c0-4.6-3.2-8.5-7.8-9.5z" />
          {/* Ilo / base chiara della castagna */}
          <path
            d="M7.2 16.4c1.4-1.3 3.1-1.9 4.8-1.9s3.4.6 4.8 1.9"
            stroke={active ? accentRed : accentGold}
            strokeWidth="1.7"
          />
        </svg>
      );

    case 'calcolosi':
      // Profilo renale + calcolo evidenziato in oro/rosso
      return (
        <svg {...commonProps}>
          <path d="M14.5 3.5c-4.2 0-7.5 3.6-7.5 8.5s3.3 8.5 7.5 8.5c2.2 0 3.5-1.4 3.5-3.3 0-1.5-1-2.5-2.1-3.2-.8-.5-1.2-1.2-1.2-2s.4-1.5 1.2-2c1.1-.7 2.1-1.7 2.1-3.2 0-1.9-1.3-3.3-3.5-3.3z" />
          <polygon
            points="12,10.2 13.8,12 12,13.8 10.2,12"
            fill={active ? accentRed : accentGold}
            stroke={active ? accentRed : accentGold}
            strokeWidth="1.2"
          />
        </svg>
      );

    case 'oncologia':
      // Fiocco oncologico vettoriale
      return (
        <svg {...commonProps}>
          <path d="M12 13.5L7.2 20.5" />
          <path d="M12 13.5l4.8 7" />
          <path d="M9.2 14.5C7 11.8 6.8 7.6 8.8 5.2c1.6-1.9 4.8-1.9 6.4 0 2 2.4 1.8 6.6-.4 9.3" />
          <circle
            cx="12"
            cy="9"
            r="1.5"
            fill={accentRed}
            stroke={accentRed}
            strokeWidth="1"
          />
        </svg>
      );

    case 'incontinenza':
      // Goccia urinaria minimalista
      return (
        <svg {...commonProps}>
          <path d="M12 3.2C12 3.2 6 10.1 6 14.5a6 6 0 0 0 12 0C18 10.1 12 3.2 12 3.2z" />
          <path
            d="M9.4 15.1a2.7 2.7 0 0 0 2.6 2.3"
            stroke={accentGold}
            strokeWidth="1.7"
          />
        </svg>
      );

    case 'andrologia':
      // Simbolo andrologico (Marte)
      return (
        <svg {...commonProps}>
          <circle cx="9.8" cy="14.2" r="5.2" />
          <path d="M13.6 10.4L19.5 4.5" />
          <path d="M14.8 4.5h4.7v4.7" />
        </svg>
      );

    default:
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="7" />
        </svg>
      );
  }
}

export default VisitAreaIcon;
