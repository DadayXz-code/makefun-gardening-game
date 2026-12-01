// The garden's rules: beds, crops, water, seasons, pests and the day loop.
// Pure state and transitions — nothing here touches the canvas or the DOM.
import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, GRID, GROWTH_PER_DAY, PEST_DAMAGE,
  PEST_SCORE, QUOTA_BONUS, SEASON_CLEAR_BONUS, SEASON_COUNT, SEASONS, START_COINS,
  SUMMER_DRY, WATER_PER_DAY,
} from './config.js';
import { mulberry32, shuffle } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_YEAR_OVER = 1;
export const EVENT_SEASON_CHANGED = 2;

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, pest: false, ready: false, justPlanted: 0 };
}

export function newState(seed) {
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push(emptyPlot());
  return {
    seed,
    rng: mulberry32(seed),
    day: 1,
    seasonIndex: 0,
    coins: START_COINS,
    score: 0,
    harvested: 0,
    harvestedByCrop: { carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    seeds: { carrot: 3, tomato: 2, sunflower: 1, pumpkin: 0 },
    quotaDone: 0,
    quotaMet: false,
    plots,
    raining: false,
    snowing: false,
    message: '',
    messageTimer: 0,
    dayLog: [],
    totalEarned: 0,
    pestsShooed: 0,
    yearOver: false,
    frozen: false,
  };
}

/** The season the garden is in right now. */
export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

/** Day number inside the current season, 1-based. */
export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

/** Growth stage 0..3 of a planted plot (3 = ready to harvest). */
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  const need = crop.days * 100;
  if (plot.growth >= need) return 3;
  if (plot.growth >= need * 0.66) return 2;
  if (plot.growth >= need * 0.33) return 1;
  return 0;
}

/** Sell price of one ripe crop, with the season's favourite bonus applied. */
export function sellPrice(state, cropId) {
  const crop = CROPS[cropId];
  const season = seasonOf(state);
  const mult = season.favourite === cropId ? season.bonus : 1;
  return Math.round(crop.sell * mult);
}

/** Can this plot take a seed right now? Winter freezes the soil. */
export function canPlant(state) {
  return seasonOf(state).id !== 'winter';
}

export function plantSeed(state, plotIndex, cropId) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop) return { ok: false, why: 'Bedeng sudah terisi.' };
  if (!canPlant(state)) return { ok: false, why: 'Tanah beku! Tunggu musim semi.' };
  if ((state.seeds[cropId] ?? 0) <= 0) return { ok: false, why: `Tidak ada benih ${CROPS[cropId].name}. Beli dulu.` };
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.moisture = 30;
  plot.ready = false;
  plot.justPlanted = 1;
  state.message = `${CROPS[cropId].name} ditanam! Siram supaya tumbuh.`;
  state.messageTimer = 2.5;
  return { ok: true };
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return { ok: false, why: 'Tidak ada tanaman di sini.' };
  if (plot.ready) return { ok: false, why: 'Sudah siap panen — klik untuk memanen!' };
  plot.moisture = 100;
  state.message = 'Disiram! Tanaman segar kembali.';
  state.messageTimer = 1.5;
  return { ok: true };
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop || !plot.ready) return { ok: false, why: 'Belum siap panen.' };
  const price = sellPrice(state, plot.crop);
  const cropId = plot.crop;
  state.coins += price;
  state.totalEarned += price;
  state.score += price;
  state.harvested += 1;
  state.harvestedByCrop[cropId] += 1;
  state.quotaDone += 1;
  state.plots[plotIndex] = emptyPlot();
  state.message = `Panen ${CROPS[cropId].name}! +${price} koin.`;
  state.messageTimer = 2;
  if (!state.quotaMet && state.quotaDone >= seasonOf(state).quota) {
    state.quotaMet = true;
    state.coins += QUOTA_BONUS;
    state.score += QUOTA_BONUS;
    state.message = `Target musim tercapai! Bonus +${QUOTA_BONUS} koin.`;
    state.messageTimer = 3;
  }
  return { ok: true, price, cropId };
}

export function shooPest(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.pest) return { ok: false };
  plot.pest = false;
  state.pestsShooed += 1;
  state.score += PEST_SCORE;
  state.message = `Siput diusir! +${PEST_SCORE} skor.`;
  state.messageTimer = 1.5;
  return { ok: true };
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.cost) return { ok: false, why: 'Koin tidak cukup!' };
  state.coins -= crop.cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.message = `Beli 1 benih ${crop.name} (-${crop.cost} koin).`;
  state.messageTimer = 1.5;
  return { ok: true };
}

/** One plot's screen rectangle. */
export function plotRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * GRID.cell,
    y: GRID.y + row * GRID.cell,
    w: GRID.plot,
    h: GRID.plot,
  };
}

/** Which plot, if any, holds the point (x, y). */
export function plotAt(x, y) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

function spawnPests(state) {
  const planted = state.plots
    .map((plot, i) => ({ plot, i }))
    .filter(({ plot }) => plot.crop && !plot.ready && !plot.pest);
  if (planted.length === 0) return;
  const count = state.rng() < 0.3 ? 1 : 0;
  for (const { i } of shuffle(state.rng, planted).slice(0, count)) {
    state.plots[i].pest = true;
  }
}

/** A pest sometimes wanders off on its own overnight. */
function pestsWanderOff(state) {
  for (const plot of state.plots) {
    if (plot.pest && state.rng() < 0.5) plot.pest = false;
  }
}

function rollWeather(state) {
  const season = seasonOf(state);
  state.raining = state.rng() < season.rain;
  state.snowing = season.id === 'winter' && state.rng() < 0.5;
  state.frozen = season.id === 'winter';
  if (state.raining) {
    for (const plot of state.plots) if (plot.crop) plot.moisture = 100;
  }
}

/**
 * End the day: crops drink and grow, pests nibble, the calendar moves on.
 * Returns EVENT_YEAR_OVER, EVENT_SEASON_CHANGED or EVENT_NONE.
 */
export function endDay(state) {
  if (state.yearOver) return EVENT_NONE;
  const season = seasonOf(state);
  const dry = season.id === 'summer' ? SUMMER_DRY : WATER_PER_DAY;
  let grew = 0;
  let ripened = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (plot.pest) {
      plot.growth = Math.max(0, plot.growth - PEST_DAMAGE);
    } else if (plot.moisture > 0) {
      const before = growthStage(plot);
      plot.growth += GROWTH_PER_DAY * season.growth;
      grew += 1;
      if (before < 3 && growthStage(plot) === 3) {
        plot.ready = true;
        ripened += 1;
      }
    }
    plot.moisture = Math.max(0, plot.moisture - dry);
    plot.justPlanted = 0;
  }
  state.day += 1;
  state.dayLog.push({ day: state.day - 1, grew, ripened, raining: state.raining });
  if (state.day > DAYS_PER_SEASON * SEASON_COUNT) {
    state.yearOver = true;
    state.score += state.coins;
    state.score += state.harvested * 10;
    return EVENT_YEAR_OVER;
  }
  const newSeasonIndex = Math.min(SEASON_COUNT - 1, Math.floor((state.day - 1) / DAYS_PER_SEASON));
  let event = EVENT_NONE;
  if (newSeasonIndex !== state.seasonIndex) {
    state.seasonIndex = newSeasonIndex;
    state.quotaDone = 0;
    state.quotaMet = false;
    state.coins += SEASON_CLEAR_BONUS;
    state.score += SEASON_CLEAR_BONUS;
    event = EVENT_SEASON_CHANGED;
  }
  spawnPests(state);
  pestsWanderOff(state);
  rollWeather(state);
  return event;
}

/** Stars (0..3) for the finished year, from score and harvests. */
export function finalStars(state) {
  if (state.harvested >= 24 && state.totalEarned >= 500) return 3;
  if (state.harvested >= 16 && state.totalEarned >= 300) return 2;
  if (state.harvested >= 8) return 1;
  return 0;
}

export { CROPS, CROP_ORDER, SEASONS };
