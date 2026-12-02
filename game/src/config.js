// VOID VAULT — the save state and the tuning constants.
// One run, one save: wave 10 of 12, GOLD RUSH, the vault half-full and the multiplier unbanked.
export const SAVE = {
  wave: 10,
  waves: 12,
  waveName: 'GOLD RUSH',
  score: 47320,
  best: 49850,
  runs: 41,
  lives: 6,
  shards: 58,
  hull: 66,
  vaultBanked: 12400,
  unbankedMult: 14,
  unbankedValue: 8400,
  bossHp: 3,
  bossMax: 6,
  timer: '0:53',
};

// The game-over ledger — six rows that sum exactly to SAVE.score (47,320).
// The unbanked 8,400 is NOT in the ledger: it was lost on death, and is shown as lost.
export const LEDGER = [
  { label: 'SLINGSHOT CHAINS x14', value: 14200 },
  { label: 'VAULT BANKED (3 BANKS)', value: 12400 },
  { label: 'SHARD HARVEST 58', value: 8900 },
  { label: 'GOLD RUSH WAVE BONUS', value: 6100 },
  { label: 'BOSS DAMAGE 3/6', value: 3720 },
  { label: 'FLARES DODGED 11', value: 2000 },
];

// Priced abilities — each with its own key, shown in the boss banner.
export const COSTS = {
  burstShards: 10, // [B] BURST: clear the rocks around the comet
  lockShards: 5, // [O] ORBIT LOCK: hold an orbit for 6s
  bankKey: 'K', // [K] BANK: convert the multiplier into score
  burstKey: 'B',
  lockKey: 'O',
};

// Banking: every multiplier point is worth 600 score when banked.
// x14 banked = 8,400 — exactly the "AT RISK" number on the cover.
export const BANK_VALUE_PER_MULT = 600;

// The three planets of the Gold Rush field, each with a role and a palette.
export const PLANETS = [
  { name: 'AURELIA', x: 300, y: 300, r: 74, ring: true, gold: true, combo: 'x14' },
  { name: 'VESPER', x: 980, y: 250, r: 62, ring: true, gold: false, combo: 'x9' },
  { name: 'EMBER', x: 700, y: 540, r: 56, ring: false, gold: false, combo: 'x6' },
];

export const BOSS = { name: 'THE VOID KING', x: 640, y: 140, r: 46, next: 'PULL' };
export const FLARES = { incoming: 2, inSeconds: 8 };
export const CANVAS = { w: 1280, h: 720 };
