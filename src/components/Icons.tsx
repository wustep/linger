import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;

const base = (p: P): P => ({
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  ...p,
});

export const ChevronLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const ArrowRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const Undo = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 010 11H11" />
  </svg>
);

export const Sliders = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </svg>
);

export const Close = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const Check = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const Flip = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 12a8 8 0 0113.7-5.6L20 9" />
    <path d="M20 4v5h-5" />
    <path d="M20 12a8 8 0 01-13.7 5.6L4 15" />
    <path d="M4 20v-5h5" />
  </svg>
);

export const Shuffle = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h3c4 0 6 10 10 10h3M17 14l3 3-3 3" />
    <path d="M4 17h3c1.6 0 2.8-1.6 3.8-3.5M14 8.6C14.9 7.6 15.8 7 17 7h3M17 4l3 3-3 3" />
  </svg>
);

/** The iOS share glyph, for the add-to-home-screen hint. */
export const ShareIOS = (p: P) => (
  <svg {...base({ width: 16, height: 16, ...p })}>
    <path d="M12 3v12M8 7l4-4 4 4" />
    <path d="M7 11H5v9h14v-9h-2" />
  </svg>
);

export const Question = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.8" />
    <circle cx="12" cy="17.2" r="0.6" fill="currentColor" stroke="none" />
  </svg>
);
