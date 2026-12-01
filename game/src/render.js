// Every pixel of EMBERGARDEN: sky, soil, plants at each growth stage, pests,
// the HUD (coins, seed and harvest inventory, season calendar) and the screens.
// All art is drawn with canvas shapes — no image files are shipped.
import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, GRID, SEASONS, VIEW,
} from './config.js';
import {
  dayInSeason, finalStars, growthStage, plotRect, seasonOf, sellPrice,
} from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_END = 'end';

const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at its growth stage, rooted at (x, baseY), `size` tall. */
export function drawCrop(ctx, cropId, stage, x, baseY, size, t) {
  const crop = CROPS[cropId];
  const sway = Math.sin(t * 1.6 + x * 0.05) * 2;
  ctx.save();
  ctx.translate(x + sway, baseY);
  if (stage === 0) {
    leaf(ctx, -5, -6, 12, -0.5, crop.leaf);
    leaf(ctx, 5, -6, 12, 0.5, crop.leaf);
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.arc(0, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -size * 0.35, 0, -size * 0.55);
    ctx.stroke();
    leaf(ctx, -4, -size * 0.3, 16, -0.7, crop.leaf);
    leaf(ctx, 5, -size * 0.38, 16, 0.7, crop.leaf);
    leaf(ctx, 0, -size * 0.5, 14, 0, '#5cb85c');
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -size * 0.4, 0, -size * 0.7);
    ctx.stroke();
    for (const [lx, ly, ang, len] of [[-12, -size * 0.35, -0.9, 22], [12, -size * 0.4, 0.9, 22], [-8, -size * 0.6, -0.5, 20], [9, -size * 0.62, 0.5, 20], [0, -size * 0.72, 0, 18]]) {
      leaf(ctx, lx, ly, len, ang, crop.leaf);
    }
    if (cropId === 'carrot') {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.lineTo(5, -2);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Stage 3 draws at a fixed 58-unit design size, scaled to `size`.
    ctx.scale(size / 58, size / 58);
    const S = 58;
    if (cropId === 'carrot') {
      for (const [lx, ly, ang] of [[-14, -S * 0.5, -0.8], [14, -S * 0.5, 0.8], [0, -S * 0.66, 0]]) {
        leaf(ctx, lx, ly, 26, ang, '#3f9e4d');
      }
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(8, -4);
      ctx.lineTo(0, 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff9d5c';
      ctx.fillRect(-6, -2, 12, 3);
    } else if (cropId === 'tomato') {
      ctx.strokeStyle = '#2f7d3a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(6, -S * 0.4, 0, -S * 0.75);
      ctx.stroke();
      for (const [lx, ly, ang] of [[-14, -S * 0.4, -0.9], [14, -S * 0.45, 0.9], [0, -S * 0.7, 0]]) {
        leaf(ctx, lx, ly, 24, ang, '#2f7d3a');
      }
      ctx.fillStyle = crop.color;
      for (const [fx, fy, r] of [[-12, -S * 0.35, 8], [12, -S * 0.5, 9], [0, -S * 0.3, 8], [-4, -S * 0.62, 7]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8a7a';
        ctx.beginPath();
        ctx.arc(fx - 2, fy - 2, r * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.color;
      }
    } else if (cropId === 'sunflower') {
      ctx.strokeStyle = '#4c8a3f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -S * 0.85);
      ctx.stroke();
      leaf(ctx, -8, -S * 0.4, 20, -0.8, '#4c8a3f');
      leaf(ctx, 9, -S * 0.55, 20, 0.8, '#4c8a3f');
      const hy = -S * 0.95;
      ctx.fillStyle = crop.color;
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 14, hy + Math.sin(a) * 14, 8, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath();
      ctx.arc(0, hy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a06a1e';
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 5, hy + Math.sin(a) * 5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // pumpkin: low vine, big orange fruit
      ctx.strokeStyle = '#3c7a34';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-24, -4);
      ctx.quadraticCurveTo(0, -16, 24, -4);
      ctx.stroke();
      leaf(ctx, -18, -10, 18, -0.7, '#3c7a34');
      leaf(ctx, 18, -10, 18, 0.7, '#3c7a34');
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(0, -12, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c85f0e';
      ctx.lineWidth = 2;
      for (const off of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.ellipse(off, -12, 6, 17, 0, -Math.PI / 2.4, Math.PI / 2.4);
        ctx.stroke();
      }
      ctx.strokeStyle = '#3c7a34';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.quadraticCurveTo(6, -36, 12, -32);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSnail(ctx, x, y, t) {
  const bob = Math.sin(t * 3 + x) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#8a6d4b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.arc(-2, -8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -8, 5, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#5c3a1e';
  ctx.beginPath();
  ctx.arc(12, -6, 2, 0, Math.PI * 2);
  ctx.arc(14, -6, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlot(ctx, state, index, t) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 16;
  ctx.fillStyle = '#6b4423';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  const wet = plot.moisture / 100;
  ctx.fillStyle = wet > 0.4 ? '#5a3018' : '#7d5233';
  rr(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    const fy = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }
  if (state.frozen) {
    ctx.fillStyle = 'rgba(190,220,245,0.45)';
    rr(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 9);
    ctx.fill();
    text(ctx, '❄', cx, r.y + 20, 16, '#eaf6ff', 'center');
  }
  if (plot.crop) {
    const stage = growthStage(plot);
    drawCrop(ctx, plot.crop, stage, cx, baseY, 58, t);
    if (plot.ready) {
      const pulse = 0.6 + Math.sin(t * 4) * 0.4;
      ctx.fillStyle = `rgba(255, 215, 0, ${0.55 + pulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(cx, r.y + 18, 5 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, 'PANEN!', cx, r.y + 34, 13, '#ffd700', 'center');
    } else if (plot.moisture < 35) {
      text(ctx, '💧', cx, r.y + 20, 15, '#ffffff', 'center');
    }
    if (plot.pest) drawSnail(ctx, cx + 34, baseY - 4, t);
    // moisture bar
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, r.x + 12, r.y + r.h - 10, r.w - 24, 6, 3);
    ctx.fill();
    ctx.fillStyle = plot.moisture > 35 ? '#4aa3df' : '#e8a13a';
    rr(ctx, r.x + 12, r.y + r.h - 10, (r.w - 24) * (plot.moisture / 100), 6, 3);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    text(ctx, '+', cx, r.y + r.h / 2, 34, 'rgba(255,255,255,0.35)', 'center');
  }
}

function drawSky(ctx, state, t) {
  const season = seasonOf(state);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(1, season.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // sun or moon
  if (season.id === 'winter') {
    ctx.fillStyle = '#f4f8ff';
    ctx.beginPath();
    ctx.arc(1120, 70, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfeef7';
    ctx.beginPath();
    ctx.arc(1112, 64, 6, 0, Math.PI * 2);
    ctx.arc(1128, 78, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(1120, 70, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,77,0.7)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + t * 0.1;
      ctx.beginPath();
      ctx.moveTo(1120 + Math.cos(a) * 38, 70 + Math.sin(a) * 38);
      ctx.lineTo(1120 + Math.cos(a) * 48, 70 + Math.sin(a) * 48);
      ctx.stroke();
    }
  }
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((t * 12 + i * 430) % 1400) - 60;
    const cy = 44 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // rolling hills behind the beds
  ctx.fillStyle = season.id === 'winter' ? '#cfe3d8' : '#8fbf6a';
  ctx.beginPath();
  ctx.moveTo(0, 108);
  ctx.quadraticCurveTo(320, 78, 640, 104);
  ctx.quadraticCurveTo(960, 128, 1280, 96);
  ctx.lineTo(1280, 112);
  ctx.lineTo(0, 112);
  ctx.closePath();
  ctx.fill();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,251,240,0.94)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTopBar(ctx, state) {
  panel(ctx, 8, 8, 1264, 56, 'rgba(43,66,32,0.92)');
  text(ctx, '🌱 EMBERGARDEN', 26, 38, 24, '#ffe9a8');
  text(ctx, 'Kebun Empat Musim', 302, 40, 14, '#cfe8b0');
  const season = seasonOf(state);
  text(ctx, `🪙 ${state.coins}`, 470, 38, 22, '#ffd94d');
  text(ctx, `Skor ${state.score}`, 600, 38, 20, '#ffffff');
  text(ctx, `Hari ${Math.min(state.day, 20)}/20`, 730, 38, 20, '#ffffff');
  ctx.fillStyle = season.color;
  rr(ctx, 830, 18, 150, 36, 18);
  ctx.fill();
  text(ctx, `Musim ${season.name}`, 905, 38, 18, '#ffffff', 'center');
  const quota = season.quota;
  const done = Math.min(state.quotaDone, quota);
  text(ctx, `Target panen ${done}/${quota}${state.quotaMet ? ' ✓' : ''}`, 1000, 38, 18, state.quotaMet ? '#8dff8d' : '#ffe9a8');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 1140, 28, 110, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#8dff8d';
  rr(ctx, 1140, 28, 110 * (done / quota), 14, 7);
  ctx.fill();
}

function shortName(crop) {
  return crop.id === 'sunflower' ? 'B. Matahari' : crop.name;
}

function drawSeedShop(ctx, state, ui) {
  panel(ctx, 8, 76, 216, 330);
  text(ctx, '🌾 BENIH', 118, 100, 17, '#5a3c14', 'center');
  let y = 128;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = ui.selectedCrop === id;
    const count = state.seeds[id] ?? 0;
    ctx.fillStyle = selected ? '#ffe9a8' : '#f3ead2';
    rr(ctx, 18, y, 196, 44, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8702a' : 'rgba(90,60,20,0.3)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawCrop(ctx, id, 2, 46, y + 40, 30, 0);
    text(ctx, shortName(crop), 66, y + 14, 15, '#4a2f10');
    text(ctx, `${crop.key} · ${crop.cost} koin`, 66, y + 32, 12, '#7a5a30');
    text(ctx, `x${count}`, 198, y + 22, 18, count > 0 ? '#2f7d3a' : '#c0392b', 'right');
    y += 52;
  }
  text(ctx, 'Klik benih untuk memilih,', 118, y + 8, 12, '#7a5a30', 'center');
  text(ctx, 'tombol B untuk membeli 1.', 118, y + 26, 12, '#7a5a30', 'center');
}

function drawHarvestBox(ctx, state) {
  panel(ctx, 8, 414, 216, 132);
  text(ctx, '🧺 HASIL PANEN', 118, 436, 16, '#5a3c14', 'center');
  let y = 462;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const n = state.harvestedByCrop[id] ?? 0;
    drawCrop(ctx, id, 3, 30, y + 11, 12, 0);
    text(ctx, `${shortName(crop)}: ${n}`, 54, y + 5, 13, '#4a2f10');
    text(ctx, `jual ${sellPrice(state, id)}`, 200, y + 5, 11, '#7a5a30', 'right');
    y += 19;
  }
  text(ctx, `Total panen: ${state.harvested}`, 118, 538, 13, '#5a3c14', 'center');
}

function drawCalendar(ctx, state) {
  panel(ctx, 934, 76, 338, 330);
  text(ctx, '📅 KALENDER MUSIM', 1103, 100, 17, '#5a3c14', 'center');
  let y = 126;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    const current = s === state.seasonIndex;
    const doneSeason = s < state.seasonIndex;
    ctx.fillStyle = current ? season.color : doneSeason ? '#d8d8c8' : '#f3ead2';
    rr(ctx, 946, y, 314, 40, 10);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    const icon = ['🌸', '☀️', '🍂', '❄️'][s];
    text(ctx, `${icon} ${season.name}`, 960, y + 20, 16, current ? '#ffffff' : '#4a2f10');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const filled = doneSeason || (current && d < dayInSeason(state)) || (current && d === dayInSeason(state) - 1);
      const dx = 1150 + d * 20;
      ctx.fillStyle = filled ? '#ffffff' : 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(dx, y + 20, 7, 0, Math.PI * 2);
      ctx.fill();
      if (current && d === dayInSeason(state) - 1) {
        ctx.strokeStyle = '#5a3c14';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    y += 48;
  }
  const season = seasonOf(state);
  text(ctx, season.motto, 1103, y + 6, 13, '#7a5a30', 'center');
  text(ctx, `Favorit: ${CROPS[season.favourite].name} x${season.bonus} harga jual`, 1103, y + 26, 12, '#2f7d3a', 'center');
  text(ctx, state.raining ? '🌧 Hujan — semua bedeng tersiram!' : state.snowing ? '🌨 Salju turun — tanaman tumbuh pelan.' : '☀️ Langit cerah.', 1103, y + 46, 12, '#4a6a8a', 'center');
}

function drawSideButtons(ctx, state, ui) {
  panel(ctx, 934, 418, 338, 128);
  const btn = (x, y, w, label, active) => {
    ctx.fillStyle = active ? '#e8702a' : '#7a9e4d';
    rr(ctx, x, y, w, 40, 10);
    ctx.fill();
    text(ctx, label, x + w / 2, y + 21, 16, '#ffffff', 'center');
  };
  btn(946, 432, 150, '⏭ Hari Berikutnya', false);
  btn(1108, 432, 140, '⏸ Jeda (P)', false);
  btn(946, 484, 150, ui.tool === 'water' ? '💧 Siram: AKTIF' : '💧 Siram (W)', ui.tool === 'water');
  btn(1108, 484, 140, state.muted ? '🔇 Suara: Mati' : '🔊 Suara: Hidup', false);
  text(ctx, 'Klik bedeng: tanam · siram · panen', 1103, 534, 12, '#7a5a30', 'center');
}

function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#4aa3df';
  rr(ctx, -16, -12, 34, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#2f7fc2';
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(38, -16);
  ctx.lineTo(38, -2);
  ctx.lineTo(16, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f7fc2';
  ctx.beginPath();
  ctx.arc(40, -16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f7fc2';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-20, 2, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(0, -14, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // droplets
  ctx.fillStyle = 'rgba(74,163,223,0.85)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 34 + i * 4, y + 6 + i * 7, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSeedPacket(ctx, x, y, cropId) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#fff8e0';
  rr(ctx, -14, -18, 28, 36, 5);
  ctx.fill();
  ctx.strokeStyle = crop.color;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawCrop(ctx, cropId, 1, 0, 12, 18, 0);
  ctx.restore();
}

function drawParticles(ctx, ui) {
  for (const p of ui.particles) {
    if (p.kind === 'drop') {
      ctx.fillStyle = 'rgba(74,163,223,0.9)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'coin') {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c89b1e';
      ctx.font = `bold 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('¢', p.x, p.y + 4);
    } else if (p.kind === 'rain') {
      ctx.strokeStyle = 'rgba(120,170,220,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 3, p.y + 12);
      ctx.stroke();
    } else if (p.kind === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const f of ui.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    text(ctx, f.text, f.x, f.y, 18, f.color, 'center');
    ctx.globalAlpha = 1;
  }
}

function drawMessage(ctx, state) {
  if (state.messageTimer <= 0 || !state.message) return;
  ctx.globalAlpha = Math.min(1, state.messageTimer);
  panel(ctx, 340, 668, 600, 36, 'rgba(43,66,32,0.92)');
  text(ctx, state.message, 640, 687, 16, '#ffe9a8', 'center');
  ctx.globalAlpha = 1;
}

export function drawGame(ctx, state, ui, t) {
  drawSky(ctx, state, t);
  // garden ground
  ctx.fillStyle = '#7fae56';
  rr(ctx, 224, 100, 700, 560, 18);
  ctx.fill();
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) drawPlot(ctx, state, i, t);
  drawTopBar(ctx, state);
  drawSeedShop(ctx, state, ui);
  drawHarvestBox(ctx, state);
  drawCalendar(ctx, state);
  drawSideButtons(ctx, state, ui);
  drawParticles(ctx, ui);
  // hover highlight on the bed under the mouse
  if (ui.screen === SCREEN_PLAY && ui.hoverPlot >= 0) {
    const r = plotRect(ui.hoverPlot);
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
    ctx.stroke();
  }
  // the tool in hand follows the mouse
  if (ui.screen === SCREEN_PLAY && ui.mouse.inside) {
    if (ui.tool === 'water') drawWateringCan(ctx, ui.mouse.x, ui.mouse.y, -0.25);
    else drawSeedPacket(ctx, ui.mouse.x, ui.mouse.y, ui.selectedCrop);
  }
  drawMessage(ctx, state);
}

function bigPanel(ctx, title, lines, accent) {
  panel(ctx, 290, 130, 700, 460, 'rgba(255,251,240,0.97)');
  ctx.fillStyle = accent;
  rr(ctx, 290, 130, 700, 64, 14);
  ctx.fill();
  text(ctx, title, 640, 163, 34, '#ffffff', 'center');
  let y = 230;
  for (const line of lines) {
    text(ctx, line, 640, y, 18, '#4a2f10', 'center');
    y += 32;
  }
  return y;
}

export function drawTitle(ctx, state, ui, t) {
  drawGame(ctx, state, { ...ui, screen: SCREEN_PLAY, mouse: { ...ui.mouse, inside: false } }, t);
  ctx.fillStyle = 'rgba(20,40,16,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const y = bigPanel(ctx, '🌱 EMBERGARDEN', [
    'Kebun Empat Musim — tanam, siram, panen!',
    '',
    'Pilih benih di rak kiri, klik bedeng untuk menanam.',
    'Klik tanaman untuk menyiram, klik yang berkilau untuk panen.',
    'Usir siput dengan sekali klik. Penuhi target panen tiap musim.',
    'Empat musim, 20 hari — seberapa besar kebunmu tumbuh?',
    '',
    '🖱 Klik · ⌨ 1-4 benih · B beli · W siram · Spasi akhiri hari',
  ], '#2f7d3a');
  ctx.fillStyle = '#e8702a';
  rr(ctx, 520, y + 6, 240, 52, 14);
  ctx.fill();
  text(ctx, '▶ MULAI BERKEBUN', 640, y + 33, 20, '#ffffff', 'center');
  text(ctx, 'Game orisinal — dibuat untuk make.fun', 640, y + 84, 13, '#fff8e0', 'center');
}

export function drawPause(ctx, state, ui, t) {
  drawGame(ctx, state, ui, t);
  ctx.fillStyle = 'rgba(20,40,16,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  bigPanel(ctx, '⏸ JEDA', [
    'Kebunmu menunggu dengan sabar.',
    '',
    'Tekan P atau klik untuk lanjut berkebun.',
  ], '#7a5a30');
}

export function drawEnd(ctx, state, ui, t) {
  drawGame(ctx, state, { ...ui, mouse: { ...ui.mouse, inside: false } }, t);
  ctx.fillStyle = 'rgba(20,40,16,0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const stars = finalStars(state);
  const starRow = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const y = bigPanel(ctx, '🎉 SETAHUN BERKEBUN!', [
    `Skor akhir: ${state.score}   ·   Koin: ${state.coins}`,
    `Total panen: ${state.harvested} tanaman   ·   Siput diusir: ${state.pestsShooed}`,
    `Koin dari panen: ${state.totalEarned}`,
    '',
    starRow,
    stars === 3 ? 'Kebun legendaris! Empat musim takluk semua.' : stars === 2 ? 'Kebun yang subur — hampir sempurna!' : stars === 1 ? 'Panen yang lumayan — coba lagi musim depan!' : 'Musim depan pasti lebih hijau.',
    '',
    'Tekan R untuk berkebun lagi.',
  ], '#e8702a');
  ctx.fillStyle = '#2f7d3a';
  rr(ctx, 520, y + 6, 240, 52, 14);
  ctx.fill();
  text(ctx, '↻ MAIN LAGI (R)', 640, y + 33, 20, '#ffffff', 'center');
}

export function draw(ctx, state, ui, t) {
  if (ui.screen === SCREEN_TITLE) drawTitle(ctx, state, ui, t);
  else if (ui.screen === SCREEN_PAUSE) drawPause(ctx, state, ui, t);
  else if (ui.screen === SCREEN_END) drawEnd(ctx, state, ui, t);
  else drawGame(ctx, state, ui, t);
}
