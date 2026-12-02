# VOID VAULT

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c12/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c12/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

VOID VAULT is an orbit-slingshot arcade game with one new economy: the multiplier is a vault.
Sling the comet past the planets to grow the multiplier, then press **[K] BANK** to convert it
into score — banked score reads as gold bars in the HUD. Die with the multiplier unbanked and
you **lose it**: the cover shows "UNBANKED ×14 — 8,400 AT RISK" in red. BANK NOW (safe, smaller)
vs RIDE (bigger, lose it all on one hit) is the live decision, every second of every wave.

Two more priced abilities share the boss banner: **[B] BURST** (10 shards, clear the rocks) and
**[O] ORBIT LOCK** (5 shards, hold an orbit). The boss is THE VOID KING (HP 3/6); the second
threat is incoming FLARES (2 in 8s) — plus the unbanked multiplier itself.

Save state: WAVE 10 OF 12 "GOLD RUSH" — SCORE 47,320, BEST 49,850, RUNS 41, LIVES 6, SHARDS 58,
HULL 66%, VAULT BANKED 12,400, UNBANKED ×14, BOSS HP 3/6, timer 0:53. The game-over ledger sums
exactly to 47,320, and the lost unbanked 8,400 is shown honestly as lost.

Look: deep indigo night + gold vault-glow. Banded shaded planets with halos and crescent
highlights, a burning-corona black hole, gold coin trails — painted, never flat.

## Play
Open `game/index.html` in a desktop browser (no network needed). Steer with the mouse / arrow
keys; [K] bank, [B] burst, [O] orbit lock, [R] instant restart.

## Structure
- `game/index.html` — the page (canvas 1280×720, loads the modules)
- `game/src/config.js` — save state, ledger, costs, planets, boss
- `game/src/state.js` — run state + the vault economy (bank / burst / lock / rock hit)
- `game/src/world.js` — deterministic field: planets, boss, rocks, flares, comet orbit
- `game/src/render.js` — the painter (sky, nebula, stars, grain, banded planets, comet, boss)
- `game/src/hud.js` — the HUD (score, wave, boss banner, vault, vitals rail)
- `game/src/shots.js` — the four staged shots (cover, pick-1-of-3, game over, vault moment)
- `game/src/input.js` — keyboard, one key per decision
- `game/src/main.js` — the loop + cover freeze + `?shot=1..4` staged mode
- `main.ts` — the entrypoint: copies game/ + screenshots/ to /output, writes dossier.json
- `tools/render_shots.py` — the Pillow painter that renders the four screenshots
