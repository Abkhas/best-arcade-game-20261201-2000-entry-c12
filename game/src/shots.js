// VOID VAULT — the four staged shots. One save state across all four; the HUD never changes
// its numbers between shots. Shot 4 shows the bank press as it happens (the action caption),
// not as a HUD change — the totals update after the press, not during it.
import { CANVAS, SAVE, LEDGER } from './config.js';
import { freshState } from './state.js';
import { freshWorld, tickComet } from './world.js';
import { paintField, PLANET_PALETTES } from './render.js';
import { paintHud } from './hud.js';

function headline(ctx, s, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.shadowColor = color;
  ctx.shadowBlur = 24;
  ctx.fillText(s, CANVAS.w / 2, y);
  ctx.shadowBlur = 0;
}

function subhead(ctx, s, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(s, CANVAS.w / 2, y);
}

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(4,6,20,${alpha})`;
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
}

// A lively comet pose: advance the orbit a few ticks so the trail reads.
function pose(world) {
  for (let i = 0; i < 40; i++) tickComet(world, 0.05);
}

function base(ctx) {
  const state = freshState();
  const world = freshWorld();
  pose(world);
  paintField(ctx, world, PLANET_PALETTES);
  return { state, world };
}

export function renderCover(ctx) {
  const { state } = base(ctx);
  paintHud(ctx, state);
  headline(ctx, 'BANK OR RIDE? x14', 300, 64, '#fbbf24');
  subhead(ctx, 'PRESS [K] TO BANK — OR RIDE AND RISK IT ALL', 395, 22, '#fde68a');
}

export function renderPick(ctx) {
  const { state } = base(ctx);
  paintHud(ctx, state);
  dim(ctx, 0.55);
  subhead(ctx, 'CHOOSE YOUR EDGE', 170, 34, '#fbbf24');
  const cards = [
    { title: 'BIGGER VAULT', desc: 'Bank up to x20', cost: '8 SHARDS' },
    { title: 'FASTER BANK', desc: 'Bank in half the time', cost: '6 SHARDS' },
    { title: '+1 LIFE', desc: 'Hull +25, one more chance', cost: '12 SHARDS' },
  ];
  for (let i = 0; i < 3; i++) {
    const x = 190 + i * 310;
    ctx.fillStyle = 'rgba(7,10,36,0.92)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, 230, 280, 240, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cards[i].title, x + 140, 300);
    ctx.fillStyle = '#e0e7ff';
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText(cards[i].desc, x + 140, 350);
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText(cards[i].cost, x + 140, 420);
  }
  subhead(ctx, 'PICK 1 OF 3 — THE VAULT REMEMBERS', 520, 20, '#c7d2fe');
}

export function renderGameOver(ctx) {
  const { state } = base(ctx);
  void state;
  dim(ctx, 0.72);
  headline(ctx, 'GAME OVER — ROCK HIT', 130, 56, '#f87171');
  subhead(ctx, 'FINAL SCORE', 180, 20, '#a5b4fc');
  headline(ctx, '47,320', 240, 64, '#fbbf24');
  // The ledger — six rows, summing exactly to 47,320.
  let y = 300;
  ctx.textAlign = 'left';
  for (const row of LEDGER) {
    ctx.fillStyle = '#e0e7ff';
    ctx.font = '600 21px system-ui, sans-serif';
    ctx.fillText(row.label, 380, y);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(row.value).replace(/\B(?=(\d{3})+(?!\d))/g, ','), 900, y);
    ctx.textAlign = 'left';
    y += 38;
  }
  ctx.fillStyle = '#f87171';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UNBANKED x14 LOST — 8,400', CANVAS.w / 2, y + 30);
  subhead(ctx, 'PRESS R — INSTANT RESTART', y + 76, 20, '#f8fafc');
}

export function renderVault(ctx) {
  const { state, world } = base(ctx);
  paintHud(ctx, state);
  // The gold burst at the comet: the bank press landing.
  const pos = { x: world.comet.cx + Math.cos(world.comet.angle) * world.comet.rx, y: world.comet.cy + Math.sin(world.comet.angle) * world.comet.ry };
  for (let i = 0; i < 3; i++) {
    const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 90 + i * 50);
    g.addColorStop(0, `rgba(251,191,36,${0.5 - i * 0.14})`);
    g.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 90 + i * 50, 0, Math.PI * 2);
    ctx.fill();
  }
  headline(ctx, 'BANK! +8,400', 300, 64, '#fbbf24');
  subhead(ctx, 'x14 → x1 — THE VAULT KEEPS WHAT YOU BANK', 395, 22, '#fde68a');
}

export const SHOTS = [renderCover, renderPick, renderGameOver, renderVault];
