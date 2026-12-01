// Mouse and keyboard for the garden. Clicks do the obvious thing where they
// land: a seed row picks that seed (its BUY corner buys one), a bed plants,
// waters or harvests, the footer buttons switch tools or end the day. Keys
// mirror the same moves so the game plays without a mouse too.

import { COLS, FOOTER, GARDEN, PLOT_GAP, PLOT_H, PLOT_W, ROWS, SIDEBAR } from './config.js';
import { CROP_KEYS } from './crops.js';
import { TOOL_PLANT, TOOL_WATER, buySeed, clickPlot } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

function pointIn(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Which plot, if any, sits under canvas point (x, y). */
function plotAt(x, y) {
  if (x < GARDEN.x || x > GARDEN.x + GARDEN.w || y < GARDEN.y || y > GARDEN.y + GARDEN.h) return -1;
  const col = Math.floor((x - GARDEN.x) / (PLOT_W + PLOT_GAP));
  const row = Math.floor((y - GARDEN.y) / (PLOT_H + PLOT_GAP));
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return -1;
  const px = GARDEN.x + col * (PLOT_W + PLOT_GAP);
  const py = GARDEN.y + row * (PLOT_H + PLOT_GAP);
  if (x > px + PLOT_W || y > py + PLOT_H) return -1;
  return row * COLS + col;
}

export function createInput(canvas, world) {
  const mouse = { x: 0, y: 0, inside: false };
  let actions = 0;
  let endDayQueued = false;
  let muteQueued = false;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handleClick(x, y) {
    // Beds first: the garden is the hero.
    const plot = plotAt(x, y);
    if (plot >= 0) {
      clickPlot(world, plot);
      return;
    }
    // Seed rows in the sidebar (BUY corner buys, the rest selects).
    for (let i = 0; i < CROP_KEYS.length; i += 1) {
      const rowY = SIDEBAR.y + 36 + i * 82;
      const row = { x: SIDEBAR.x + 8, y: rowY, w: SIDEBAR.w - 16, h: 74 };
      if (pointIn(x, y, row)) {
        const key = CROP_KEYS[i];
        const buy = { x: row.x + row.w - 58, y: row.y + row.h - 30, w: 50, h: 22 };
        if (pointIn(x, y, buy)) buySeed(world, key);
        else {
          world.selectedSeed = key;
          world.tool = TOOL_PLANT;
        }
        return;
      }
    }
    // Footer: tools and End Day.
    if (pointIn(x, y, { x: FOOTER.x + 12, y: FOOTER.y + 10, w: 148, h: 40 })) {
      world.tool = TOOL_PLANT;
      return;
    }
    if (pointIn(x, y, { x: FOOTER.x + 172, y: FOOTER.y + 10, w: 148, h: 40 })) {
      world.tool = TOOL_WATER;
      return;
    }
    if (pointIn(x, y, { x: FOOTER.x + FOOTER.w - 180, y: FOOTER.y + 10, w: 168, h: 40 })) {
      endDayQueued = true;
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
  });
  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    actions |= ACTION_CONFIRM;
    handleClick(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === '1' || key === '2' || key === '3') {
      world.selectedSeed = CROP_KEYS[Number(key) - 1];
      world.tool = TOOL_PLANT;
    } else if (key === 'q') world.tool = TOOL_PLANT;
    else if (key === 'w') world.tool = TOOL_WATER;
    else if (key === 'b') buySeed(world, world.selectedSeed);
    else if (key === 'n') endDayQueued = true;
    else if (key === 'p') actions |= ACTION_PAUSE;
    else if (key === 'r') actions |= ACTION_RESTART;
    else if (key === 'm') muteQueued = true;
    else if (key === 'enter' || key === ' ') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    }
  });

  return {
    mouse,
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    consumeEndDay() {
      const queued = endDayQueued;
      endDayQueued = false;
      return queued;
    },
    consumeMute() {
      const queued = muteQueued;
      muteQueued = false;
      return queued;
    },
  };
}
