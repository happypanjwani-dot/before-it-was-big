import React from 'react';
import { loadFont as loadHeavy } from '@remotion/google-fonts/ArchivoBlack';
import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono';

export const HEAVY = loadHeavy('normal', { weights: ['400'], subsets: ['latin', 'latin-ext'] }).fontFamily;
export const MONO = loadMono('normal', { weights: ['700'], subsets: ['latin', 'latin-ext'] }).fontFamily;
export const C = { yellow: '#FFD400', ink: '#141210', red: '#E3241B', paper: '#FFFDF5' };

// Price tag: the page's one recurring shape.
export const Tag = ({ width, height, fill = C.ink, children, style }) => {
  const notch = height * 0.32;
  return (
    <div style={{ position: 'relative', width, height, ...style }}>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <path
          fillRule="evenodd" fill={fill}
          d={`M${notch} 0H${width}V${height}H${notch}L0 ${height / 2}Z M${notch * 0.95} ${height / 2}m-${height * 0.08} 0a${height * 0.08} ${height * 0.08} 0 1 0 ${height * 0.16} 0a${height * 0.08} ${height * 0.08} 0 1 0 -${height * 0.16} 0Z`}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, paddingLeft: notch * 1.35, paddingRight: height * 0.14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  );
};

const Popcorn = () => (
  <g stroke={C.ink} strokeWidth="6" strokeLinejoin="round">
    {[[62, 78, 26], [100, 58, 30], [140, 76, 27], [82, 98, 24], [122, 98, 25]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={C.paper} />
    ))}
    <path d="M30 105H170L152 240H48Z" fill={C.paper} />
    <path d="M58 105H86L90 240H69Z M114 105H142L131 240H110Z" fill={C.red} stroke="none" />
    <path d="M30 105H170L152 240H48Z" fill="none" />
  </g>
);
const Cup = () => (
  <g stroke={C.ink} strokeWidth="6" strokeLinejoin="round">
    <path d="M45 70H155L140 240H60Z" fill={C.paper} />
    <path d="M51 125H149L143 190H57Z" fill={C.red} />
    <path d="M35 45H165V72H35Z" fill={C.ink} />
  </g>
);
const Bag = () => (
  <g stroke={C.ink} strokeWidth="6" strokeLinejoin="round">
    <path d="M72 100V70a28 28 0 0 1 56 0V100" fill="none" strokeWidth="10" />
    <path d="M35 95H165L175 240H25Z" fill={C.paper} />
    <path d="M30 165H170L173 205H27Z" fill={C.red} stroke="none" />
  </g>
);
const Phone = () => (
  <g stroke={C.ink} strokeWidth="6" strokeLinejoin="round">
    <rect x="50" y="35" width="100" height="205" rx="14" fill={C.ink} />
    <rect x="60" y="55" width="80" height="160" fill={C.paper} />
    <rect x="70" y="170" width="60" height="28" fill={C.red} stroke="none" />
  </g>
);
const Sachet = () => (
  <g stroke={C.ink} strokeWidth="6" strokeLinejoin="round">
    <path d="M40 40H160V240H40Z" fill={C.red} />
    <path d="M40 40H160V64H40Z M40 216H160V240H40Z" fill={C.paper} />
    <path d="M100 92C122 124 132 140 132 158a32 32 0 0 1-64 0C68 140 78 124 100 92Z" fill={C.paper} />
  </g>
);
const ICONS = { sachet: Sachet,  popcorn: Popcorn, cup: Cup, bag: Bag, phone: Phone };
export const ICON_NAMES = Object.keys(ICONS);

export const Icon = ({ name, size }) => {
  const I = ICONS[name] || Bag;
  return <svg width={size * 0.8} height={size} viewBox="0 20 200 230" preserveAspectRatio="xMidYMax meet"><I /></svg>;
};
