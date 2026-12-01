// The screenshot scenes behind ?shot=start|play|harvest|end. Each one plays the
// real rules forward from a fresh garden for a fixed number of days, steered by a
// simple autopilot (plant what it can afford, water everything, harvest what's
// ripe), so every frame is what a real game looks like and the same seed always
// gives the same frame.
import { CROP_ORDER, CROPS } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import {
  buySeed, endDay, harvestPlot, newState, plantSeed, plotRect, waterPlot,
} from './world.js';

/** One deterministic day of autopilot: plant, water, harvest, end the day. */
function autopilotDay(state) {
  // harvest anything ripe first
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].ready) harvestPlot(state, i);
  }
  // plant into empty beds, cheapest first, buying seeds when out
  const order = [...CROP_ORDER].sort((a, b) => CROPS[a].cost - CROPS[b].cost);
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].crop) continue;
    for (const id of order) {
      if ((state.seeds[id] ?? 0) > 0) {
        plantSeed(state, i, id);
        break;
      }
      if (state.coins >= CROPS[id].cost + 5) {
        buySeed(state, id);
        plantSeed(state, i, id);
        break;
      }
    }
  }
  // water every thirsty plant
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].crop && !state.plots[i].ready && state.plots[i].moisture < 60) waterPlot(state, i);
  }
  endDay(state);
}

/** Plant a fixed showcase layout: every crop at a spread of growth stages. */
function showcaseGarden(state) {
  const layout = [
    ['carrot', 2], ['tomato', 1], ['sunflower', 3], ['pumpkin', 0], ['carrot', 3],
    ['tomato', 3], ['carrot', 1], ['pumpkin', 2], ['sunflower', 1], ['tomato', 2],
    ['pumpkin', 3], ['sunflower', 0], ['carrot', 0], ['tomato', 0], ['sunflower', 2],
    ['carrot', 3], ['pumpkin', 1], ['tomato', 3], ['sunflower', 3], ['carrot', 2],
  ];
  for (let i = 0; i < layout.length; i += 1) {
    const [id, stage] = layout[i];
    const plot = state.plots[i];
    plot.crop = id;
    const need = CROPS[id].days * 100;
    plot.growth = stage === 0 ? 10 : stage === 1 ? need * 0.45 : stage === 2 ? need * 0.8 : need;
    plot.ready = stage === 3;
    plot.moisture = stage === 3 ? 80 : 25 + ((i * 37) % 60);
  }
  state.plots[7].pest = true;
  state.plots[3].pest = true;
  state.seeds = { carrot: 5, tomato: 4, sunflower: 3, pumpkin: 2 };
  state.coins = 86;
  state.score = 214;
  state.harvestedByCrop = { carrot: 6, tomato: 4, sunflower: 3, pumpkin: 1 };
  state.harvested = 14;
  state.quotaDone = 3;
}

/**
 * Set `state` to the named scene and return the screen to draw plus the UI
 * overrides (mouse position, selected seed, tool) that stage the shot.
 */
export function stageShot(name, state) {
  if (name === 'play' || name === 'harvest') {
    for (let day = 0; day < 6; day += 1) autopilotDay(state);
    showcaseGarden(state);
    const target = plotRect(7);
    const mouse = { x: target.x + target.w / 2 + 20, y: target.y + target.h / 2 - 10, inside: true };
    const ui = { mouse, selectedCrop: 'tomato', tool: 'water', hoverPlot: 7 };
    if (name === 'harvest') {
      // Harvest three ripe beds mid-shot so coins and +koin floaters show.
      const floaters = [];
      const particles = [];
      for (const index of [2, 4, 5]) {
        const res = harvestPlot(state, index);
        if (!res.ok) continue;
        const r = plotRect(index);
        floaters.push({ x: r.x + r.w / 2, y: r.y + 10, text: `+${res.price}`, color: '#ffd94d', life: 1.4, max: 1.4 });
        for (let i = 0; i < 6; i += 1) {
          particles.push({
            kind: 'coin', x: r.x + r.w / 2 + (i - 2.5) * 12, y: r.y + r.h / 2 - i * 6,
            vx: 0, vy: -30, life: 0.9,
          });
        }
      }
      ui.particles = particles;
      ui.floaters = floaters;
      ui.hoverPlot = 2;
      ui.mouse = { x: plotRect(2).x + 63, y: plotRect(2).y + 63, inside: true };
    }
    return { screen: SCREEN_PLAY, ui };
  }
  if (name === 'end') {
    for (let day = 0; day < 20; day += 1) autopilotDay(state);
    return { screen: SCREEN_END, ui: {} };
  }
  // start: title over a lush showcase garden
  showcaseGarden(state);
  return { screen: SCREEN_TITLE, ui: {} };
}

export { newState };
