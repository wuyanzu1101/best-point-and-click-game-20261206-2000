// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Where the inventory strip sits: two slots, bottom-left. */
export const INVENTORY = { x: 24, y: 652, slot: 56, gap: 10 };

export const PALETTE = {
  // Room
  wall: '#6b4a2f',
  wallDark: '#54371f',
  wallPanel: '#7d5a38',
  floor: '#4a3220',
  floorDark: '#3a2718',
  floorLight: '#5d4128',
  beam: '#3d2716',
  // Window / dusk
  duskTop: '#1c2a52',
  duskMid: '#4a3a6e',
  duskLow: '#c96f3f',
  moon: '#f4e8c8',
  star: '#ffe9a8',
  // Warm light
  lampGlow: 'rgba(255, 190, 90, 0.55)',
  lampCore: '#ffd98a',
  // Wood / brass
  wood: '#8a5a2e',
  woodDark: '#6e4522',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  brassLight: '#f2c94c',
  copper: '#b56a3c',
  // Character
  coat: '#2e7d7a',
  coatDark: '#236362',
  skin: '#f2c49b',
  hair: '#5a3a22',
  // Cat
  cat: '#d98a3c',
  catDark: '#b96f2a',
  catLight: '#f2b26b',
  // UI
  panel: '#2b1d12',
  panelEdge: '#d9a441',
  parchment: '#f4e6c2',
  parchmentDark: '#e2cf9f',
  text: '#f4ead2',
  muted: '#c9b48a',
  ink: '#2b1d12',
  danger: '#e5534b',
  good: '#8affc1',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Best (fewest clicks) win, kept in this browser only. */
export const BEST_KEY = 'clockwork-attic.best-clicks';
