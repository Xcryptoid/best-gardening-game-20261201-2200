// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps for its animations, and the renderer paints what is
// there. The game moves between four screens: title, play, paused and the
// Harvest Festival.
//
// ?seed=N fixes the decorative random. ?shot=cover|play|late|end|start (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createWorld, endDay, resetWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { SCREEN_FESTIVAL, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { playHarvest, playNight, playPlant, playWater, toggleMute } from './audio.js';

const BEST_KEY = 'moonpetal-garden-best';
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, 1.5, { x: 640, y: 360, inside: false }, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let last = performance.now();
  // The previous frame's tallies, so a click's effect gets its own sound.
  let prev = snapshot();

  function snapshot() {
    return {
      coins: world.coins,
      seeds: world.seeds.radish + world.seeds.starpepper + world.seeds.moonmelon,
      moisture: world.plots.reduce((sum, p) => sum + p.moisture, 0),
      harvested: world.harvested.radish + world.harvested.starpepper + world.harvested.moonmelon,
    };
  }

  function soundForChange() {
    const now = snapshot();
    if (now.harvested > prev.harvested) playHarvest();
    else if (now.moisture > prev.moisture) playWater();
    else if (now.seeds < prev.seeds) playPlant();
    prev = now;
  }

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    resetWorld(world);
    prev = snapshot();
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds, water them, and harvest before the festival.');
  }

  function endGame() {
    screen = SCREEN_FESTIVAL;
    if (world.coins > best) {
      best = world.coins;
      saveBest(best);
    }
    announce(`Harvest Festival. Final coins ${world.coins}. Best ${best}.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const time = now / 1000;
    const actions = input.takeActions();
    if (input.consumeMute()) toggleMute();
    if (actions & ACTION_RESTART && (screen === SCREEN_FESTIVAL || screen === SCREEN_PAUSED)) startGame();
    else if (actions & ACTION_CONFIRM && screen === SCREEN_TITLE) startGame();
    else if (actions & ACTION_CONFIRM && screen === SCREEN_FESTIVAL) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
    if (screen === SCREEN_PLAY && input.consumeEndDay()) {
      endDay(world);
      playNight();
      if (world.over) endGame();
      else announce(`Day ${world.day}. ${world.message}`);
      prev = snapshot();
    }
    if (screen === SCREEN_PLAY) soundForChange();
    canvas.style.cursor = screen === SCREEN_PLAY ? 'none' : 'default';
    renderer.draw(world, screen, time, input.mouse, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Moonpetal Garden. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
