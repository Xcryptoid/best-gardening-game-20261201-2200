// The screenshot scenes behind ?shot=cover|play|late|end|start. Each one plays
// the real rules forward from a fresh garden with a simple gardener's policy —
// harvest what's ready, water what's thirsty, plant the best seed the coins
// allow — so every frame is what a real game looks like, and the same seed
// always stages the same frame.

import { CROP_KEYS, isReady } from './crops.js';
import { TOOL_PLANT, TOOL_WATER, buySeed, endDay, harvestAt, plantAt, waterAt } from './world.js';
import { SCREEN_FESTIVAL, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** One full day of sensible gardening: harvest, water, plant, sleep. */
function autopilotDay(world) {
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (plot.crop && isReady(plot.crop, plot.growth)) harvestAt(world, i);
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (plot.crop && plot.moisture < 2) waterAt(world, i);
  }
  // Plant a few beds a day, not the whole garden at once, so the beds sit at
  // different stages: the crop rotates by column and day, so every kind
  // shows up instead of one monoculture.
  let plantedToday = 0;
  for (let i = 0; i < world.plots.length && plantedToday < 6; i += 1) {
    const plot = world.plots[i];
    if (plot.crop) continue;
    const col = i % 4;
    const key = CROP_KEYS[(col + world.day) % CROP_KEYS.length];
    if (world.seeds[key] <= 0) buySeed(world, key);
    if (world.seeds[key] > 0) {
      world.selectedSeed = key;
      if (plantAt(world, i)) plantedToday += 1;
    }
  }
  // A bed planted today gets watered tonight too, or its first night is lost.
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (plot.crop && plot.moisture < 2) waterAt(world, i);
  }
  endDay(world);
}

function runDays(world, count) {
  for (let i = 0; i < count; i += 1) autopilotDay(world);
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show.
 */
export function stageShot(name, world) {
  if (name === 'cover') {
    runDays(world, 6);
    world.tool = TOOL_WATER;
    world.selectedSeed = 'starpepper';
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'play') {
    runDays(world, 9);
    world.tool = TOOL_WATER;
    world.selectedSeed = 'moonmelon';
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'late') {
    runDays(world, 16);
    world.tool = TOOL_PLANT;
    world.selectedSeed = 'moonmelon';
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    runDays(world, 24);
    return { screen: SCREEN_FESTIVAL, best: world.coins };
  }
  runDays(world, 2);
  return { screen: SCREEN_TITLE, best: 0 };
}

export { TOOL_PLANT, TOOL_WATER, CROP_KEYS };
