// VOID VAULT — the HUD. One skin, same as the world: dark indigo panels, gold text.
// Score top-left, wave top-right, boss banner top-centre, one vitals rail at the bottom.
// The vault is always visible: banked gold bars, the unbanked multiplier, and the risk in red.
import { CANVAS, COSTS } from './config.js';
import { atRisk } from './state.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(7,10,36,0.72)';
  ctx.strokeStyle = 'rgba(245,158,11,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export function paintHud(ctx, state) {
  // Score, top-left — the biggest number on the sheet after the headline.
  panel(ctx, 16, 14, 300, 86);
  text(ctx, 'SCORE', 30, 40, 15, '#a5b4fc');
  text(ctx, String(state.score).replace(/\B(?=(\d{3})+(?!\d))/g, ','), 30, 78, 38, '#fbbf24', 800);
  text(ctx, `BEST ${String(state.best).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}  ·  RUNS ${state.runs}`, 30, 96, 13, '#c7d2fe');

  // Wave + timer, top-right.
  panel(ctx, CANVAS.w - 316, 14, 300, 86);
  text(ctx, `WAVE ${state.wave} OF ${state.waves} · ${state.waveName}`, CANVAS.w - 30, 40, 15, '#a5b4fc', 700, 'right');
  text(ctx, state.timer, CANVAS.w - 30, 78, 38, '#f8fafc', 800, 'right');
  text(ctx, 'WAVE ENDS', CANVAS.w - 30, 96, 13, '#c7d2fe', 700, 'right');

  // Boss banner, top-centre — the boss, its HP, its next move, and the three priced keys.
  panel(ctx, 380, 14, 520, 86);
  text(ctx, 'THE VOID KING', 640, 40, 15, '#fca5a5', 800, 'center');
  text(ctx, `HP ${state.bossHp}/${state.bossMax}`, 640, 62, 14, '#f8fafc', 700, 'center');
  text(ctx, `NEXT: PULL  ·  [B] BURST ${COSTS.burstShards}  ·  [O] LOCK ${COSTS.lockShards}  ·  [K] BANK`, 640, 84, 13, '#fde68a', 700, 'center');

  // The vault, bottom-left — banked gold bars + the unbanked multiplier + the risk in red.
  panel(ctx, 16, CANVAS.h - 108, 420, 92);
  text(ctx, 'VAULT', 30, CANVAS.h - 82, 15, '#a5b4fc');
  text(ctx, `BANKED ${String(state.vaultBanked).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, 30, CANVAS.h - 48, 20, '#fbbf24', 800);
  // Gold bars: one bar per bank, 3 banks so far.
  for (let i = 0; i < state.banks; i++) {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(30 + i * 26, CANVAS.h - 36, 20, 10);
  }
  text(ctx, `UNBANKED x${state.mult}`, 250, CANVAS.h - 48, 20, '#f8fafc', 800);
  text(ctx, `${String(atRisk(state)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} AT RISK`, 250, CANVAS.h - 26, 14, '#f87171', 800);

  // Vitals rail, bottom-right — lives, hull, shards.
  panel(ctx, CANVAS.w - 436, CANVAS.h - 108, 420, 92);
  const lives = '●'.repeat(state.lives) + '○'.repeat(Math.max(0, 6 - state.lives));
  text(ctx, `LIVES ${lives}`, CANVAS.w - 420, CANVAS.h - 82, 15, '#f8fafc');
  text(ctx, `HULL ${state.hull}%`, CANVAS.w - 420, CANVAS.h - 48, 22, '#4ade80', 800);
  text(ctx, `SHARDS ${state.shards}`, CANVAS.w - 220, CANVAS.h - 48, 22, '#fbbf24', 800);
  text(ctx, 'FLARES · 2 INCOMING · 8s', CANVAS.w - 420, CANVAS.h - 26, 14, '#fca5a5', 700);
}
