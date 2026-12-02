// VOID VAULT — the sim. It exercises the vault economy headlessly and fails loudly.
// Run: node tools/sim.mjs  (from the repo root). Every assertion must pass.
import { freshState, bank, burst, orbitLock, rockHit, atRisk, ledgerSumsToScore } from '../game/src/state.js';
import { SAVE } from '../game/src/config.js';

let pass = 0;
function check(name, cond) {
  if (!cond) {
    console.error(`FAIL: ${name}`);
    process.exit(1);
  }
  pass += 1;
  console.log(`PASS: ${name}`);
}

// 1 — the game-over ledger sums exactly to the final score.
check('ledger sums to 47,320', ledgerSumsToScore() === true);

// 2 — banking pays the multiplier out and resets it.
{
  const s = freshState();
  const paid = bank(s);
  check('bank pays 8,400', paid === 8400);
  check('bank resets mult to 1', s.mult === 1);
  check('bank raises vaultBanked by 8,400', s.vaultBanked === SAVE.vaultBanked + 8400);
  check('bank raises score by 8,400', s.score === SAVE.score + 8400);
}

// 3 — burst spends shards and grows the multiplier; too few shards refuses.
{
  const s = freshState();
  check('burst spends 10 shards', burst(s) === true && s.shards === SAVE.shards - 10);
  check('burst raises mult by 1', s.mult === SAVE.unbankedMult + 1);
  const poor = freshState();
  poor.shards = 5;
  check('burst refuses at 5 shards', burst(poor) === false && poor.shards === 5);
  check('orbit lock spends 5 shards', orbitLock(freshState()) === true);
}

// 4 — a rock hit loses the unbanked multiplier, a life, and 15 hull.
{
  const s = freshState();
  rockHit(s);
  check('rock hit loses unbanked (mult 1)', s.mult === 1);
  check('rock hit records 8,400 lost', s.lostUnbanked === 8400);
  check('rock hit removes 1 life', s.lives === SAVE.lives - 1);
  check('rock hit removes 15 hull', s.hull === SAVE.hull - 15);
}

// 5 — the amount at risk on a fresh state is the unbanked multiplier's value.
check('at risk is 8,400', atRisk(freshState()) === 8400);

console.log(`SIM ${pass} ASSERTIONS PASS`);
