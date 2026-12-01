// Moonpetal Garden — shared constants: canvas size, screen layout, the day
// calendar and the economy. Nothing here knows how to draw or play; it only
// names the numbers every other module agrees on.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const STEP = 1 / 60;

// One full game is 24 days: three 8-day moon cycles, then the Harvest Festival.
export const DAYS_TOTAL = 24;
export const CYCLE_DAYS = 8;
export const START_COINS = 20;
export const START_SEEDS = { radish: 3, starpepper: 2, moonmelon: 1 };

// ---- layout (all in canvas pixels) ----
export const HEADER_H = 64;
export const SIDEBAR = { x: 8, y: 76, w: 236, h: 568 };
export const GARDEN = { x: 252, y: 76, w: 1020, h: 568 };
export const FOOTER = { x: 8, y: 652, w: 1264, h: 60 };
export const COLS = 4;
export const ROWS = 3;
export const PLOT_GAP = 14;
export const PLOT_W = Math.floor((GARDEN.w - (COLS - 1) * PLOT_GAP) / COLS);
export const PLOT_H = Math.floor((GARDEN.h - (ROWS - 1) * PLOT_GAP) / ROWS);

/** Pixel rectangle of plot `index` (row-major, 0..11). */
export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: GARDEN.x + col * (PLOT_W + PLOT_GAP),
    y: GARDEN.y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

// ---- the moon calendar ----
export const MOON_PHASES = [
  'New Moon',
  'Waxing Crescent',
  'First Quarter',
  'Waxing Gibbous',
  'Full Moon',
  'Waning Gibbous',
  'Last Quarter',
  'Waning Crescent',
];
export const FULL_MOON_INDEX = 4;

/** Moon-phase index (0..7) on a given day (1-based). */
export function moonPhaseIndex(day) {
  return (day - 1) % CYCLE_DAYS;
}

/** True on the day the moon is full: harvests that day pay double. */
export function isFullMoon(day) {
  return moonPhaseIndex(day) === FULL_MOON_INDEX;
}

export const SEASONS = ['Spring Moon', 'Summer Moon', 'Autumn Moon'];

/** Which 8-day cycle a day belongs to (0, 1 or 2). */
export function seasonIndex(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / CYCLE_DAYS));
}

/** Human season name for a day. */
export function seasonName(day) {
  return SEASONS[seasonIndex(day)];
}
