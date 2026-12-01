// Glowmoth — Lantern Run: every tunable number for the game in one place.
// The garden is a dark 1280x720 canvas; the top 64 pixels are the HUD band,
// so play happens below it. Nothing here knows about drawing or sound.

export const VIEW = { width: 1280, height: 720, hudHeight: 64 };

export const MOTH = {
  radius: 16,
  accel: 2600,
  maxSpeed: 340,
  drag: 0.86,
  lives: 3,
  invulnAfterHit: 2.0,
  dashSpeed: 820,
  dashTime: 0.22,
  dashInvuln: 0.38,
  dashCooldown: 1.1,
};

export const ORB = {
  radius: 11,
  value: 10,
  goldenValue: 250,
  goldenChance: 0.06,
  lifetime: 14,
  spawnEvery: 0.9,
  maxOnScreen: 14,
  drift: 22,
};

export const WASP = {
  radius: 15,
  chaserSpeed: 118,
  darterSpeed: 165,
  spawnEveryBase: 2.4,
  spawnEveryMin: 0.85,
  grazeRadius: 52,
  grazeValue: 5,
  dashKillValue: 50,
};

export const THORN = {
  radius: 13,
  maxOnScreen: 7,
};

export const COMBO = {
  window: 3.0,
  step: 5,
  cap: 6,
};

export const WAVE = {
  orbsToClear: 10,
  orbsPerWave: 3,
  bannerTime: 2.2,
};

export const COLOURS = {
  skyTop: '#0b1030',
  skyBottom: '#1c0f38',
  hudInk: '#ffe9a8',
  scoreInk: '#fff6d8',
  mothBody: '#ffd94d',
  mothWing: '#fff3b0',
  mothGlow: '#ffcf3d',
  orb: '#ffd94d',
  orbCore: '#fff8d6',
  golden: '#ff9d2e',
  waspBody: '#2a0a2e',
  waspSpike: '#ff3d6e',
  waspEye: '#ff5c7a',
  thorn: '#7a2bff',
  thornTip: '#c9a7ff',
  popup: '#ffffff',
  banner: '#ffe9a8',
};
