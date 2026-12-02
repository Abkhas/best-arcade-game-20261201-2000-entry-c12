// VOID VAULT — the field: planets, the boss, rocks, flares, and the comet's orbit.
// Deterministic: the same seed draws the same field, so the cover freeze is byte-identical.
import { PLANETS, BOSS, FLARES, CANVAS } from './config.js';

// A tiny seeded RNG — no Math.random in the field, so staged shots never drift.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function freshWorld() {
  const rand = rng(47320);
  const rocks = [];
  for (let i = 0; i < 14; i++) {
    rocks.push({
      x: 60 + rand() * (CANVAS.w - 120),
      y: 150 + rand() * (CANVAS.h - 240),
      r: 9 + rand() * 14,
      spin: rand() * Math.PI * 2,
    });
  }
  const shards = [];
  for (let i = 0; i < 22; i++) {
    shards.push({
      x: 80 + rand() * (CANVAS.w - 160),
      y: 140 + rand() * (CANVAS.h - 220),
      tw: rand() * Math.PI * 2,
    });
  }
  return {
    planets: PLANETS,
    boss: BOSS,
    flares: FLARES,
    rocks,
    shards,
    // The comet rides an ellipse around AURELIA; angle advances with time.
    comet: { cx: 300, cy: 300, rx: 210, ry: 120, angle: 0.6, trail: [] },
  };
}

// Advance the comet one tick along its orbit; the trail keeps the last 26 points.
export function tickComet(world, dt) {
  const c = world.comet;
  c.angle += dt * 0.55;
  const x = c.cx + Math.cos(c.angle) * c.rx;
  const y = c.cy + Math.sin(c.angle) * c.ry;
  c.trail.push({ x, y });
  if (c.trail.length > 26) c.trail.shift();
  return { x, y };
}

export function cometPos(world) {
  const c = world.comet;
  return {
    x: c.cx + Math.cos(c.angle) * c.rx,
    y: c.cy + Math.sin(c.angle) * c.ry,
  };
}
