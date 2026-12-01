// The three crops: what they cost, how long they take, what they pay, and how
// a plot's growth turns into a visible stage. The whole game hangs on the
// schedule spread: one fast and cheap, one middle, one slow and rich — and the
// slow one only earns its keep if it lands ready on a full moon.

// The schedule tradeoff, in one place, because it is the whole game: a
// radish turns coins around in a single day but pays the least per bed, a
// moonmelon ties a bed up for three days and only earns its keep if it lands
// ready on a full moon or while its season lasts, and the starpepper sits
// between them. There is no single right answer — a bed planted on day 22
// can never be a moonmelon, and a bed planted on day 3 usually should be.
// The season pick bonus exists to tip that judgement, not to settle it.

export const CROPS = {
  radish: {
    key: 'radish',
    name: 'Sun Radish',
    days: 1,
    seedCost: 3,
    sell: 6,
    bulb: '#e2574c',
    leaf: '#58b368',
    blurb: '1 day · sells 6c',
  },
  starpepper: {
    key: 'starpepper',
    name: 'Starpepper',
    days: 2,
    seedCost: 6,
    sell: 14,
    bulb: '#f2b234',
    leaf: '#3f9e57',
    blurb: '2 days · sells 14c',
  },
  moonmelon: {
    key: 'moonmelon',
    name: 'Moonmelon',
    days: 3,
    seedCost: 10,
    sell: 25,
    bulb: '#9fc6e8',
    leaf: '#4d8f6a',
    blurb: '3 days · sells 25c',
  },
};

export const CROP_KEYS = ['radish', 'starpepper', 'moonmelon'];

// Each 8-day season favours one crop with bonus coins per harvest.
export const SEASON_PICK = ['radish', 'starpepper', 'moonmelon'];
export const SEASON_BONUS = { radish: 2, starpepper: 4, moonmelon: 8 };

/**
 * Visible stage of a crop from its growth (watered days so far):
 * 0 seed, 1 sprout, 2 growing, 3 ready to harvest.
 */
export function stageOf(cropKey, growth) {
  const crop = CROPS[cropKey];
  if (growth >= crop.days) return 3;
  if (growth <= 0) return 0;
  // Spread the middle growth days evenly over stages 1 and 2.
  return 1 + Math.floor(((growth - 1) * 2) / (crop.days - 1));
}

/** True when a crop has had all the watered days it needs. */
export function isReady(cropKey, growth) {
  return growth >= CROPS[cropKey].days;
}

/**
 * What one harvest pays on `day`: base price, plus the season's pick bonus,
 * doubled when the moon is full.
 */
export function sellPrice(cropKey, day, season) {
  const crop = CROPS[cropKey];
  let price = crop.sell;
  if (SEASON_PICK[season] === cropKey) price += SEASON_BONUS[cropKey];
  if ((day - 1) % 8 === 4) price *= 2;
  return price;
}
