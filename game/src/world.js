// The garden's state and its rules. A plot holds one crop, how many watered
// days it has grown, and how wet its soil is (0 dry, 1 moist, 2 wet). Water
// carries between days: wet soil stays moist tomorrow, so a crop watered today
// still grows tomorrow even if you forget the can — but a dry plot grows
// nothing, and a ready crop waits patiently until you pick it.

import {
  CYCLE_DAYS,
  DAYS_TOTAL,
  START_COINS,
  START_SEEDS,
  seasonIndex,
} from './config.js';
import { CROP_KEYS, CROPS, isReady, sellPrice } from './crops.js';

export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';

/** A fresh garden: day 1, starting coins and seeds, empty beds. */
export function createWorld() {
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvested: { radish: 0, starpepper: 0, moonmelon: 0 },
    earned: 0,
    plots: Array.from({ length: 12 }, () => ({ crop: null, growth: 0, moisture: 0 })),
    tool: TOOL_PLANT,
    selectedSeed: 'radish',
    message: '',
    messageAt: 0,
    over: false,
  };
}

/** Reset a world in place back to day 1. */
export function resetWorld(world) {
  const fresh = createWorld();
  world.day = fresh.day;
  world.coins = fresh.coins;
  world.seeds = fresh.seeds;
  world.harvested = fresh.harvested;
  world.earned = fresh.earned;
  world.plots = fresh.plots;
  world.tool = fresh.tool;
  world.selectedSeed = fresh.selectedSeed;
  world.message = fresh.message;
  world.over = false;
}

function say(world, text) {
  world.message = text;
  world.messageAt = Date.now();
}

/** Buy one seed of `key` when the coins cover it. Returns true on success. */
export function buySeed(world, key) {
  const crop = CROPS[key];
  if (world.coins < crop.seedCost) {
    say(world, `Not enough coins for a ${crop.name} seed (${crop.seedCost}c).`);
    return false;
  }
  world.coins -= crop.seedCost;
  world.seeds[key] += 1;
  say(world, `Bought a ${crop.name} seed for ${crop.seedCost}c.`);
  return true;
}

/** Plant the selected seed in an empty plot. Returns true on success. */
export function plantAt(world, index) {
  const plot = world.plots[index];
  if (plot.crop) {
    say(world, 'That bed is already planted.');
    return false;
  }
  const key = world.selectedSeed;
  if (world.seeds[key] <= 0) {
    say(world, `No ${CROPS[key].name} seeds left — buy more first.`);
    return false;
  }
  world.seeds[key] -= 1;
  plot.crop = key;
  plot.growth = 0;
  say(world, `Planted ${CROPS[key].name}. Water it tonight and it will grow.`);
  return true;
}

/** Soak a plot to full wetness. Returns true when anything changed. */
export function waterAt(world, index) {
  const plot = world.plots[index];
  if (plot.moisture >= 2) {
    say(world, 'That bed is already soaked.');
    return false;
  }
  plot.moisture = 2;
  say(world, 'Splish — the bed is soaked. It will stay damp tomorrow too.');
  return true;
}

/** Pick a ready crop and sell it at today's price. Returns the coins or 0. */
export function harvestAt(world, index) {
  const plot = world.plots[index];
  if (!plot.crop || !isReady(plot.crop, plot.growth)) return 0;
  const price = sellPrice(plot.crop, world.day, seasonIndex(world.day));
  const key = plot.crop;
  world.coins += price;
  world.earned += price;
  world.harvested[key] += 1;
  plot.crop = null;
  plot.growth = 0;
  say(world, `Harvested ${CROPS[key].name} for ${price}c!`);
  return price;
}

/**
 * One click on a plot does the obvious thing: a ready crop is harvested,
 * otherwise the current tool plants or waters.
 */
export function clickPlot(world, index) {
  const plot = world.plots[index];
  if (plot.crop && isReady(plot.crop, plot.growth)) return harvestAt(world, index) > 0;
  if (world.tool === TOOL_WATER) return waterAt(world, index);
  return plantAt(world, index);
}

/**
 * End the day: every watered crop grows one step, every bed dries one notch,
 * the moon moves on. Returns how many crops grew, for the night's message.
 */
export function endDay(world) {
  let grew = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (plot.crop && !isReady(plot.crop, plot.growth)) {
      if (plot.moisture > 0) {
        plot.growth += 1;
        grew += 1;
      } else {
        thirsty += 1;
      }
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
  }
  world.day += 1;
  if (world.day > DAYS_TOTAL) {
    world.over = true;
    say(world, 'The Harvest Festival is here!');
    return { grew, thirsty };
  }
  const bits = [];
  if (grew > 0) bits.push(`${grew} crop${grew > 1 ? 's' : ''} grew overnight`);
  if (thirsty > 0) bits.push(`${thirsty} thirsty — water them!`);
  say(world, bits.length > 0 ? `Day ${world.day}. ${bits.join(' · ')}.` : `Day ${world.day}. A quiet night in the garden.`);
  return { grew, thirsty };
}

/** How many plots currently hold a crop of each kind (for the seed panel). */
export function plantedCounts(world) {
  const counts = { radish: 0, starpepper: 0, moonmelon: 0 };
  for (const plot of world.plots) {
    if (plot.crop) counts[plot.crop] += 1;
  }
  return counts;
}

export { CROP_KEYS };
