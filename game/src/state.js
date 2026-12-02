// VOID VAULT — the run state and the vault economy.
// The multiplier is a vault, not a score. BANK converts it; death loses it.
import { SAVE, LEDGER, COSTS, BANK_VALUE_PER_MULT } from './config.js';

export function freshState() {
  return {
    wave: SAVE.wave,
    waves: SAVE.waves,
    waveName: SAVE.waveName,
    score: SAVE.score,
    best: SAVE.best,
    runs: SAVE.runs,
    lives: SAVE.lives,
    shards: SAVE.shards,
    hull: SAVE.hull,
    vaultBanked: SAVE.vaultBanked,
    mult: SAVE.unbankedMult,
    bossHp: SAVE.bossHp,
    bossMax: SAVE.bossMax,
    timer: SAVE.timer,
    banks: 3,
    over: false,
    deathCause: '',
  };
}

// [K] BANK: the multiplier becomes score, then resets to x1.
// Banking x14 pays 14 * 600 = 8,400 — the exact number the cover calls "AT RISK".
export function bank(state) {
  if (state.over || state.mult <= 1) return 0;
  const paid = state.mult * BANK_VALUE_PER_MULT;
  state.vaultBanked += paid;
  state.score += paid;
  state.banks += 1;
  state.mult = 1;
  return paid;
}

// [B] BURST: spend 10 shards, clear the rocks around the comet, +1 multiplier.
export function burst(state) {
  if (state.over || state.shards < COSTS.burstShards) return false;
  state.shards -= COSTS.burstShards;
  state.mult = Math.min(state.mult + 1, 20);
  return true;
}

// [O] ORBIT LOCK: spend 5 shards, hold the current orbit for 6s.
export function orbitLock(state) {
  if (state.over || state.shards < COSTS.lockShards) return false;
  state.shards -= COSTS.lockShards;
  return true;
}

// A rock hit: lose a life and 15 hull — and the unbanked multiplier is LOST.
export function rockHit(state) {
  if (state.over) return;
  state.lives -= 1;
  state.hull = Math.max(0, state.hull - 15);
  state.lostUnbanked = state.mult * BANK_VALUE_PER_MULT;
  state.mult = 1;
  if (state.lives <= 0) {
    state.over = true;
    state.deathCause = 'ROCK HIT';
  }
}

// The value currently at risk if the comet dies right now.
export function atRisk(state) {
  return state.mult * BANK_VALUE_PER_MULT;
}

// The game-over ledger sums exactly to the final score — verify it, never trust it.
export function ledgerSumsToScore() {
  return LEDGER.reduce((sum, row) => sum + row.value, 0) === SAVE.score;
}
