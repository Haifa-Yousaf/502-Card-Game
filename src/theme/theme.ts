export interface Colors {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryText: string;
  accent: string;
  win: string;
  loss: string;
  danger: string;
  overlay: string;
}

// Purple + gold identity (the table itself stays green, as the assignment asks).
export const lightColors: Colors = {
  background: '#F6F3FB',
  surface: '#FFFFFF',
  surfaceAlt: '#ECE6F7',
  text: '#1E1633',
  textMuted: '#6B6385',
  border: '#DDD4EE',
  primary: '#6D3FD1',
  primaryText: '#FFFFFF',
  accent: '#F2B01E',
  win: '#1E9E5A',
  loss: '#D43D51',
  danger: '#D43D51',
  overlay: 'rgba(20,10,40,0.55)',
};

export const darkColors: Colors = {
  background: '#120D1F',
  surface: '#1C152E',
  surfaceAlt: '#271E3F',
  text: '#F1ECFB',
  textMuted: '#A99FC4',
  border: '#35295A',
  primary: '#9B7DFF',
  primaryText: '#120A2A',
  accent: '#F5BE3A',
  win: '#3ECF8E',
  loss: '#FF6B7F',
  danger: '#FF6B7F',
  overlay: 'rgba(5,0,15,0.7)',
};

/** Emerald felt with a gradient, a gold rim and soft purple-tinted panels. */
export const felt = {
  light: '#1C8A5C',
  dark: '#10654A',
  gradientLight: ['#27A874', '#14724D', '#0C4A33'] as [string, string, string],
  gradientDark: ['#16805A', '#0D5A40', '#07372A'] as [string, string, string],
  edge: '#0B3D26',
  rim: '#E8B84A',
  panel: 'rgba(24,10,48,0.48)',
  panelStrong: 'rgba(24,10,48,0.66)',
  text: '#FFFFFF',
  textSoft: 'rgba(255,255,255,0.78)',
};

export const cardColors = {
  face: '#FFFDF6',
  red: '#C8283D',
  black: '#1D1730',
  back: '#5A1738',
  backDeep: '#3E0F28',
  backAccent: '#D4A64A',
  selected: '#FFD04A',
};
