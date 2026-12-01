// Mouse and keyboard: where the pointer is, which bed it hovers, which keys act.
// The game logic lives in world.js; this file only translates raw events.
import { CROP_ORDER } from './config.js';
import { plotAt } from './world.js';

export function createInput(canvas) {
  const input = {
    mouse: { x: 0, y: 0, inside: false, clicked: false, clickX: 0, clickY: 0 },
    keys: new Set(),
    pressed: [],
  };
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { input.mouse.inside = false; });
  canvas.addEventListener('mousedown', (event) => {
    const p = toGame(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.clicked = true;
    input.mouse.clickX = p.x;
    input.mouse.clickY = p.y;
  });
  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (!event.repeat) input.pressed.push(event.code);
    input.keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.code));
  return input;
}

/** Consume the click (if any) and return its game coordinates, else null. */
export function takeClick(input) {
  if (!input.mouse.clicked) return null;
  input.mouse.clicked = false;
  return { x: input.mouse.clickX, y: input.mouse.clickY };
}

/** Consume pressed keys and return them. */
export function takeKeys(input) {
  const keys = input.pressed;
  input.pressed = [];
  return keys;
}

/** Which seed card (if any) holds the point (x, y). Cards match render.js's shop. */
export function seedCardAt(x, y) {
  if (x < 18 || x > 214) return null;
  let cardY = 128;
  for (const id of CROP_ORDER) {
    if (y >= cardY && y < cardY + 44) return id;
    cardY += 52;
  }
  return null;
}

/** Which side button (if any) holds the point (x, y). Buttons match render.js. */
export function sideButtonAt(x, y) {
  if (y >= 432 && y < 472) {
    if (x >= 946 && x < 1096) return 'endDay';
    if (x >= 1108 && x < 1248) return 'pause';
  }
  if (y >= 484 && y < 524) {
    if (x >= 946 && x < 1096) return 'water';
    if (x >= 1108 && x < 1248) return 'mute';
  }
  return null;
}

/** Which plot (if any) holds the point (x, y). */
export function bedAt(x, y) {
  return plotAt(x, y);
}
