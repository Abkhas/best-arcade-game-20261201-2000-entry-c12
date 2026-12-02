// VOID VAULT — the painter. Deep indigo night + gold vault-glow.
// Every planet is a shaded sphere with bands, a halo and a crescent — never a flat disc.
// The field is painted in layers: sky, nebula, stars, grain, orbits, planets, comet, boss, rocks.
import { CANVAS } from './config.js';
import { rng } from './world.js';

function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS.h);
  g.addColorStop(0, '#070a24');
  g.addColorStop(0.45, '#12163a');
  g.addColorStop(0.8, '#1d1440');
  g.addColorStop(1, '#120e2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
}

function nebula(ctx, rand) {
  const clouds = [
    { x: 220, y: 180, r: 260, c: 'rgba(124, 58, 237, 0.20)' },
    { x: 1020, y: 140, r: 240, c: 'rgba(217, 70, 159, 0.16)' },
    { x: 640, y: 560, r: 300, c: 'rgba(45, 212, 191, 0.10)' },
    { x: 900, y: 420, r: 200, c: 'rgba(245, 158, 11, 0.10)' },
  ];
  for (const cl of clouds) {
    const g = ctx.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, cl.r);
    g.addColorStop(0, cl.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cl.x - cl.r, cl.y - cl.r, cl.r * 2, cl.r * 2);
  }
  void rand;
}

function stars(ctx, rand) {
  for (let i = 0; i < 190; i++) {
    const x = rand() * CANVAS.w;
    const y = rand() * CANVAS.h;
    const r = 0.5 + rand() * 1.4;
    ctx.globalAlpha = 0.25 + rand() * 0.65;
    ctx.fillStyle = rand() > 0.85 ? '#fcd34d' : '#e0e7ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function grain(ctx, rand) {
  for (let i = 0; i < 900; i++) {
    ctx.globalAlpha = 0.03 + rand() * 0.05;
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#000000';
    ctx.fillRect(rand() * CANVAS.w, rand() * CANVAS.h, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
}

// A banded, shaded sphere: radial light, three darker bands, a crescent highlight, a halo.
export function paintPlanet(ctx, p, palette) {
  const { x, y, r } = p;
  // Halo — the planet glows against the dark field.
  const halo = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.1);
  halo.addColorStop(0, palette.halo);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
  // Sphere: light falls from the top-left.
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, palette.light);
  g.addColorStop(0.55, palette.mid);
  g.addColorStop(1, palette.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // Bands, clipped to the disc.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 3; i++) {
    const by = y - r * 0.5 + i * r * 0.5;
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = palette.band;
    ctx.beginPath();
    ctx.ellipse(x, by, r * 0.98, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Crescent highlight, top-left rim.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r - 2, Math.PI * 0.9, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
}

// A thick luminous orbit ring — never thin or dashed.
export function paintOrbit(ctx, p, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 7;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, p.r + 46, (p.r + 46) * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function paintComet(ctx, world) {
  const c = world.comet;
  // Gold trail: the last 26 orbit points, fading.
  for (let i = 0; i < c.trail.length; i++) {
    const t = c.trail[i];
    const a = (i / c.trail.length) * 0.7;
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(t.x, t.y, 2 + (i / c.trail.length) * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const pos = { x: c.cx + Math.cos(c.angle) * c.rx, y: c.cy + Math.sin(c.angle) * c.ry };
  const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 32);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, '#fde68a');
  g.addColorStop(1, 'rgba(245,158,11,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2);
  ctx.fill();
}

// The Void King: a black disc with a burning corona — the single focal threat.
export function paintBoss(ctx, boss) {
  const corona = ctx.createRadialGradient(boss.x, boss.y, boss.r * 0.6, boss.x, boss.y, boss.r * 2.2);
  corona.addColorStop(0, 'rgba(249,115,22,0.55)');
  corona.addColorStop(0.5, 'rgba(220,38,38,0.22)');
  corona.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = corona;
  ctx.fillRect(boss.x - boss.r * 2.2, boss.y - boss.r * 2.2, boss.r * 4.4, boss.r * 4.4);
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251,191,36,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.r, 0, Math.PI * 2);
  ctx.stroke();
}

export function paintRocks(ctx, world) {
  for (const rock of world.rocks) {
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.spin);
    ctx.fillStyle = '#1e1b2e';
    ctx.strokeStyle = 'rgba(226,232,240,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -rock.r);
    ctx.lineTo(rock.r * 0.8, 0);
    ctx.lineTo(0, rock.r);
    ctx.lineTo(-rock.r * 0.8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function paintShards(ctx, world) {
  for (const s of world.shards) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.tw);
    ctx.fillStyle = '#fcd34d';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 6);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// Band palettes for the three planets — the painter owns these.
export const PLANET_PALETTES = {
  AURELIA: { light: '#fde68a', mid: '#d97706', dark: '#78350f', band: '#92400e', halo: 'rgba(245,158,11,0.35)' },
  VESPER: { light: '#c4b5fd', mid: '#7c3aed', dark: '#2e1065', band: '#4c1d95', halo: 'rgba(139,92,246,0.30)' },
  EMBER: { light: '#fecaca', mid: '#ea580c', dark: '#7f1d1d', band: '#9a3412', halo: 'rgba(234,88,12,0.30)' },
};

// The whole field, in layer order. `palettes` maps planet names to band palettes.
export function paintField(ctx, world, palettes) {
  const rand = rng(47320);
  sky(ctx);
  nebula(ctx, rand);
  stars(ctx, rand);
  grain(ctx, rand);
  for (const p of world.planets) paintOrbit(ctx, p, p.gold ? '#f59e0b' : '#8b5cf6');
  for (const p of world.planets) paintPlanet(ctx, p, palettes[p.name]);
  paintShards(ctx, world);
  paintRocks(ctx, world);
  paintComet(ctx, world);
  paintBoss(ctx, world.boss);
}
