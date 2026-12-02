// VOID VAULT — the loop. One rule in ten seconds: sling, grow the multiplier, bank it before you die.
// ?shot=1..4 renders one staged shot and stops (the cover freeze is deterministic).
import { CANVAS } from './config.js';
import { freshState, rockHit } from './state.js';
import { freshWorld, tickComet, cometPos } from './world.js';
import { paintField, PLANET_PALETTES } from './render.js';
import { paintHud } from './hud.js';
import { SHOTS } from './shots.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.w;
canvas.height = CANVAS.h;

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);

const state = freshState();
const world = freshWorld();
bindInput(state, () => {
  const s = freshState();
  Object.assign(state, s);
});

// The cover freeze: the first frame is deterministic — same seed, same pose, same bytes.
function draw() {
  paintField(ctx, world, PLANET_PALETTES);
  paintHud(ctx, state);
}

if (shot >= 1 && shot <= 4) {
  SHOTS[shot - 1](ctx);
} else {
  let last = performance.now();
  let rocksHit = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    tickComet(world, dt);
    // Rocks drift toward the comet; a close pass is a hit (one per 6s, at most).
    const pos = cometPos(world);
    for (const rock of world.rocks) {
      const dx = rock.x - pos.x;
      const dy = rock.y - pos.y;
      if (dx * dx + dy * dy < 900 && now - rocksHit > 6000) {
        rocksHit = now;
        rockHit(state);
      }
    }
    draw();
    if (!state.over) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
