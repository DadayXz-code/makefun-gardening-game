// EMBERGARDEN — Kebun Empat Musim: the game loop, screens and player actions.
// World rules live in world.js, drawing in render.js, input in input.js.
import { CROPS, CROP_ORDER, STEP, VIEW } from './config.js';
import { GardenAudio } from './audio.js';
import { bedAt, createInput, seedCardAt, sideButtonAt, takeClick, takeKeys } from './input.js';
import { SCREEN_END, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE, draw } from './render.js';
import { stageShot } from './shots.js';
import {
  buySeed, endDay, harvestPlot, newState, plantSeed, plotRect, seasonOf,
  shooPest, waterPlot, EVENT_SEASON_CHANGED, EVENT_YEAR_OVER,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = new GardenAudio();
const input = createInput(canvas);

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '20261202') || 20261202;

let state = newState(seed);
const ui = {
  screen: SCREEN_TITLE,
  selectedCrop: 'carrot',
  tool: 'water',
  mouse: { x: 640, y: 360, inside: false },
  hoverPlot: -1,
  particles: [],
  floaters: [],
};
let time = 0;
let lastStatus = '';

function setStatus(text) {
  if (text === lastStatus) return;
  lastStatus = text;
  statusEl.textContent = text;
}

function addFloater(x, y, text, color) {
  ui.floaters.push({ x, y, text, color, life: 1.4, max: 1.4 });
}

function burstDrops(plotIndex) {
  const r = plotRect(plotIndex);
  for (let i = 0; i < 14; i += 1) {
    ui.particles.push({
      kind: 'drop',
      x: r.x + 10 + Math.random() * (r.w - 20),
      y: r.y + 8 + Math.random() * 20,
      vx: 0,
      vy: 90 + Math.random() * 80,
      life: 0.5 + Math.random() * 0.3,
    });
  }
}

function burstCoins(plotIndex, amount) {
  const r = plotRect(plotIndex);
  for (let i = 0; i < 8; i += 1) {
    ui.particles.push({
      kind: 'coin',
      x: r.x + r.w / 2 + (Math.random() - 0.5) * 50,
      y: r.y + r.h / 2,
      vx: (Math.random() - 0.5) * 60,
      vy: -90 - Math.random() * 60,
      life: 0.9,
    });
  }
  addFloater(r.x + r.w / 2, r.y + 10, `+${amount}`, '#ffd94d');
}

function weatherParticles() {
  if (state.raining) {
    for (let i = 0; i < 3; i += 1) {
      ui.particles.push({
        kind: 'rain', x: Math.random() * VIEW.width, y: -10,
        vx: -20, vy: 420, life: 1.8,
      });
    }
  }
  if (state.snowing) {
    for (let i = 0; i < 2; i += 1) {
      ui.particles.push({
        kind: 'snow', x: Math.random() * VIEW.width, y: -10,
        vx: (Math.random() - 0.5) * 30, vy: 50 + Math.random() * 30, life: 6,
      });
    }
  }
}

function stepParticles(dt) {
  for (const p of ui.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  ui.particles = ui.particles.filter((p) => p.life > 0 && p.y < VIEW.height + 20);
  for (const f of ui.floaters) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  ui.floaters = ui.floaters.filter((f) => f.life > 0);
}

/** What a click on a bed does: shoo a pest, harvest, water, or plant. */
function clickBed(index) {
  const plot = state.plots[index];
  if (plot.pest) {
    if (shooPest(state, index).ok) audio.pest();
    return;
  }
  if (plot.crop && plot.ready) {
    const res = harvestPlot(state, index);
    if (res.ok) {
      audio.harvest();
      audio.coin();
      burstCoins(index, res.price);
    }
    return;
  }
  if (plot.crop) {
    const res = waterPlot(state, index);
    if (res.ok) {
      audio.water();
      burstDrops(index);
    } else {
      audio.error();
    }
    return;
  }
  const res = plantSeed(state, index, ui.selectedCrop);
  if (res.ok) {
    audio.plant();
    burstDrops(index);
  } else {
    audio.error();
  }
}

function doEndDay() {
  const event = endDay(state);
  if (event === EVENT_YEAR_OVER) {
    ui.screen = SCREEN_END;
    audio.gameOver();
  } else if (event === EVENT_SEASON_CHANGED) {
    state.message = `Musim ${seasonOf(state).name} tiba! Bonus +20 koin.`;
    state.messageTimer = 3;
    audio.seasonJingle();
  } else if (state.raining) {
    state.message = 'Hujan turun — semua bedeng tersiram gratis!';
    state.messageTimer = 2.5;
    audio.rain();
  }
}

function handleClick(click) {
  audio.ensure();
  if (ui.screen === SCREEN_TITLE) {
    ui.screen = SCREEN_PLAY;
    audio.click();
    audio.seasonJingle();
    return;
  }
  if (ui.screen === SCREEN_END) {
    state = newState(seed + 1);
    ui.screen = SCREEN_TITLE;
    audio.click();
    return;
  }
  if (ui.screen === SCREEN_PAUSE) {
    ui.screen = SCREEN_PLAY;
    audio.click();
    return;
  }
  const card = seedCardAt(click.x, click.y);
  if (card) {
    ui.selectedCrop = card;
    ui.tool = 'seed';
    audio.click();
    return;
  }
  const button = sideButtonAt(click.x, click.y);
  if (button === 'endDay') {
    doEndDay();
    return;
  }
  if (button === 'pause') {
    ui.screen = SCREEN_PAUSE;
    audio.click();
    return;
  }
  if (button === 'water') {
    ui.tool = ui.tool === 'water' ? 'seed' : 'water';
    audio.click();
    return;
  }
  if (button === 'mute') {
    state.muted = audio.toggleMute();
    return;
  }
  const bed = bedAt(click.x, click.y);
  if (bed >= 0) clickBed(bed);
}

function handleKeys() {
  for (const code of takeKeys(input)) {
    if (code === 'KeyM') {
      state.muted = audio.toggleMute();
      continue;
    }
    if (code === 'Escape' || code === 'KeyP') {
      if (ui.screen === SCREEN_PLAY) ui.screen = SCREEN_PAUSE;
      else if (ui.screen === SCREEN_PAUSE) ui.screen = SCREEN_PLAY;
      continue;
    }
    if (ui.screen === SCREEN_TITLE && (code === 'Enter' || code === 'Space')) {
      ui.screen = SCREEN_PLAY;
      audio.ensure();
      audio.seasonJingle();
      continue;
    }
    if (ui.screen === SCREEN_END && code === 'KeyR') {
      state = newState(seed + 1);
      ui.screen = SCREEN_TITLE;
      continue;
    }
    if (ui.screen !== SCREEN_PLAY) continue;
    if (code === 'Space') {
      doEndDay();
      continue;
    }
    if (code === 'KeyW') {
      ui.tool = ui.tool === 'water' ? 'seed' : 'water';
      audio.click();
      continue;
    }
    if (code === 'KeyB') {
      const res = buySeed(state, ui.selectedCrop);
      if (res.ok) audio.coin();
      else audio.error();
      continue;
    }
    const cropIndex = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
    if (cropIndex >= 0) {
      ui.selectedCrop = CROP_ORDER[cropIndex];
      ui.tool = 'seed';
      audio.click();
    }
  }
}

function update(dt) {
  time += dt;
  handleKeys();
  const click = takeClick(input);
  if (click) handleClick(click);
  ui.mouse.x = input.mouse.x;
  ui.mouse.y = input.mouse.y;
  ui.mouse.inside = input.mouse.inside;
  ui.hoverPlot = ui.screen === SCREEN_PLAY ? bedAt(ui.mouse.x, ui.mouse.y) : -1;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  if (ui.screen === SCREEN_PLAY) weatherParticles();
  stepParticles(dt);
  const season = seasonOf(state);
  const ready = state.plots.filter((p) => p.ready).length;
  setStatus(
    ui.screen === SCREEN_TITLE
      ? 'Embergarden: kebun empat musim. Tekan Enter atau klik untuk mulai berkebun.'
      : ui.screen === SCREEN_END
        ? `Setahun berkebun selesai. Skor akhir ${state.score}, total panen ${state.harvested}.`
        : `Musim ${season.name}, hari ${state.day} dari 20. Koin ${state.coins}, skor ${state.score}, ${ready} tanaman siap panen.`,
  );
}

function frame(now) {
  update(STEP);
  draw(ctx, state, ui, time);
  if (!shotName) requestAnimationFrame(frame);
}

canvas.width = VIEW.width;
canvas.height = VIEW.height;

// A staged screenshot scene plays the real rules, then draws one frame.
if (shotName) {
  const staged = stageShot(shotName, state);
  ui.screen = staged.screen;
  Object.assign(ui, staged.ui ?? {});
  ui.particles = staged.ui?.particles ?? [];
  ui.floaters = staged.ui?.floaters ?? [];
  draw(ctx, state, ui, 2.5);
  setStatus('Embergarden screenshot scene.');
} else {
  requestAnimationFrame(frame);
}

export { state, ui };
// Debug handle for headless play-testing (read-only state inspection).
window.__ember = { getState: () => state, getUi: () => ui };
