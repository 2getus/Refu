import React from 'react';

export function getRefuLogoSvgString({ height = 34, bgColor = '#ffffff' } = {}) {
  return `<svg height="${height}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="RefU">
    <path d="M14 10H35C44.5 10 50 15.2 50 23.2C50 30.2 45.4 35.1 38.2 36.2L14 36.2V10Z" fill="#FACC15" />
    <path d="M23 18.2H34.2C38.4 18.2 40.8 20.1 40.8 23.2C40.8 26.3 38.4 28.2 34.2 28.2H23V18.2Z" fill="${bgColor}" />
    <rect x="14" y="10" width="9" height="44" rx="1.5" fill="#FACC15" />
    <path d="M30.5 34.5L40.5 34.5L46.5 43.2L37.8 45.8L30.5 34.5Z" fill="#FACC15" />
    <g>
      <path d="M37.8 45.8L46.5 43.2L54 55.8L39.8 53.2L37.8 45.8Z" fill="#DC2626" />
      <line x1="44.2" y1="47.2" x2="52.6" y2="54.8" stroke="${bgColor}" stroke-width="1.6" stroke-linecap="round" />
      <circle cx="43.6" cy="46.6" r="1.4" fill="${bgColor}" />
    </g>
  </svg>`;
}

export function RefuLogo({ height = 34, onClick, title = 'RefU' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: onClick ? 'pointer' : 'default',
        lineHeight: 0,
      }}
    >
      <svg
        height={height}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={title}
      >
        <path
          d="M14 10H35C44.5 10 50 15.2 50 23.2C50 30.2 45.4 35.1 38.2 36.2L14 36.2V10Z"
          fill="#FACC15"
        />
        <path
          d="M23 18.2H34.2C38.4 18.2 40.8 20.1 40.8 23.2C40.8 26.3 38.4 28.2 34.2 28.2H23V18.2Z"
          fill="var(--bg-surface, #111114)"
        />
        <rect x="14" y="10" width="9" height="44" rx="1.5" fill="#FACC15" />
        <path
          d="M30.5 34.5L40.5 34.5L46.5 43.2L37.8 45.8L30.5 34.5Z"
          fill="#FACC15"
        />
        <g>
          <path
            d="M37.8 45.8L46.5 43.2L54 55.8L39.8 53.2L37.8 45.8Z"
            fill="#DC2626"
          />
          <line
            x1="44.2"
            y1="47.2"
            x2="52.6"
            y2="54.8"
            stroke="var(--bg-surface, #111114)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle
            cx="43.6"
            cy="46.6"
            r="1.4"
            fill="var(--bg-surface, #111114)"
          />
        </g>
      </svg>
    </button>
  );
}
