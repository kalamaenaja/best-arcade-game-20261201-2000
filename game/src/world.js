// The garden itself: the moth, the pollen, the thornwasps, the brambles,
// and the rules that move them. This file owns all game state and every
// rule; it knows nothing about pixels or sound, and reports what happened
// through a small events list the main loop turns into sound and popups.

import { COLOURS, COMBO, MOTH, ORB, THORN, VIEW, WASP, WAVE } from './config.js';
import { makeRng } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    rng,
    seed,
    time: 0,
    status: 'title',
    score: 0,
    best: 0,
    lives: MOTH.lives,
    wave: 1,
    combo: 0,
    comboTimer: 0,
    waveQuota: WAVE.orbsToClear,
    waveCollected: 0,
    waveTimer: 0,
    banner: '',
    bannerTimer: 0,
    orbTimer: 0.4,
    waspTimer: 2.2,
    thornTimer: 6,
    goldenTimer: 18,
    shake: 0,
    deathCause: '',
    overReason: '',
    moth: {
      x: VIEW.width / 2,
      y: VIEW.height / 2 + 60,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      invuln: 0,
      dashTime: 0,
      dashCooldown: 0,
      flap: 0,
    },
    orbs: [],
    wasps: [],
    thorns: [],
    motes: [],
    particles: [],
    popups: [],
    events: [],
  };
  for (let i = 0; i < 46; i++) {
    world.motes.push({
      x: rng.range(0, VIEW.width),
      y: rng.range(VIEW.hudHeight, VIEW.height),
      r: rng.range(1, 2.6),
      drift: rng.range(6, 20),
      phase: rng.range(0, Math.PI * 2),
    });
  }
  return world;
}

export function startRun(world) {
  const keepBest = world.best;
  const fresh = createWorld((world.seed + 7919) >>> 0);
  Object.assign(world, fresh);
  world.best = keepBest;
  world.status = 'playing';
  world.banner = 'WAVE 1 — GATHER THE POLLEN';
  world.bannerTimer = WAVE.bannerTime;
  world.events.push('start');
}

function addPopup(world, x, y, text, colour) {
  world.popups.push({ x, y, text, colour: colour || COLOURS.popup, life: 1.1, max: 1.1 });
}

function burst(world, x, y, colour, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = world.rng.range(0, Math.PI * 2);
    const s = world.rng.range(speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: world.rng.range(0.3, 0.7),
      max: 0.7,
      r: world.rng.range(2, 4.5),
      colour,
    });
  }
}

function spawnOrb(world, golden) {
  const margin = 60;
  const x = world.rng.range(margin, VIEW.width - margin);
  const y = world.rng.range(VIEW.hudHeight + margin, VIEW.height - margin);
  world.orbs.push({
    x, y,
    r: ORB.radius,
    golden: Boolean(golden),
    age: 0,
    phase: world.rng.range(0, Math.PI * 2),
    vx: world.rng.range(-ORB.drift, ORB.drift),
    vy: world.rng.range(-ORB.drift, ORB.drift),
  });
}

function spawnWasp(world, kind) {
  const side = world.rng.int(0, 3);
  let x;
  let y;
  if (side === 0) { x = world.rng.range(0, VIEW.width); y = VIEW.hudHeight + 8; }
  else if (side === 1) { x = world.rng.range(0, VIEW.width); y = VIEW.height - 8; }
  else if (side === 2) { x = 8; y = world.rng.range(VIEW.hudHeight, VIEW.height); }
  else { x = VIEW.width - 8; y = world.rng.range(VIEW.hudHeight, VIEW.height); }
  const speed = kind === 'darter'
    ? WASP.darterSpeed + world.wave * 7
    : WASP.chaserSpeed + world.wave * 8;
  world.wasps.push({
    x, y,
    r: WASP.radius,
    kind,
    speed,
    angle: world.rng.range(0, Math.PI * 2),
    phase: world.rng.range(0, Math.PI * 2),
    grazed: false,
    age: 0,
  });
}

function spawnWaspPattern(world) {
  // Waves arrive in readable shapes, not random soup: a ring, a line, or
  // a pair of darters from opposite edges.
  const shape = world.rng.pick(['ring', 'line', 'pair', 'pair']);
  const count = Math.min(2 + Math.floor(world.wave / 2), 6);
  if (shape === 'ring') {
    const cx = world.rng.range(220, VIEW.width - 220);
    const cy = world.rng.range(VIEW.hudHeight + 160, VIEW.height - 160);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      world.wasps.push({
        x: cx + Math.cos(a) * 190, y: cy + Math.sin(a) * 190,
        r: WASP.radius, kind: 'chaser',
        speed: WASP.chaserSpeed + world.wave * 8,
        angle: a, phase: world.rng.range(0, Math.PI * 2),
        grazed: false, age: 0,
      });
    }
  } else if (shape === 'line') {
    const y = world.rng.range(VIEW.hudHeight + 90, VIEW.height - 90);
    const fromLeft = world.rng.chance(0.5);
    for (let i = 0; i < count; i++) {
      world.wasps.push({
        x: fromLeft ? -20 - i * 52 : VIEW.width + 20 + i * 52,
        y,
        r: WASP.radius, kind: 'darter',
        speed: WASP.darterSpeed + world.wave * 7,
        angle: fromLeft ? 0 : Math.PI,
        phase: world.rng.range(0, Math.PI * 2),
        grazed: false, age: 0,
      });
    }
  } else {
    spawnWasp(world, 'darter');
    spawnWasp(world, world.rng.chance(0.5) ? 'chaser' : 'darter');
  }
}

function spawnThorn(world) {
  const margin = 70;
  world.thorns.push({
    x: world.rng.range(margin, VIEW.width - margin),
    y: world.rng.range(VIEW.hudHeight + margin, VIEW.height - margin),
    r: THORN.radius,
    age: 0,
    phase: world.rng.range(0, Math.PI * 2),
  });
}

function multiplier(world) {
  return 1 + Math.min(Math.floor(world.combo / COMBO.step), COMBO.cap - 1);
}

function collectOrb(world, orb) {
  world.combo += 1;
  world.comboTimer = COMBO.window;
  world.waveCollected += 1;
  const mult = multiplier(world);
  const value = (orb.golden ? ORB.goldenValue : ORB.value) * mult;
  world.score += value;
  burst(world, orb.x, orb.y, orb.golden ? COLOURS.golden : COLOURS.orb, orb.golden ? 22 : 10, 190);
  addPopup(world, orb.x, orb.y - 14, `+${value}${mult > 1 ? ` x${mult}` : ''}`, orb.golden ? COLOURS.golden : COLOURS.orbCore);
  world.events.push(orb.golden ? 'golden' : 'collect');
  if (world.waveCollected >= world.waveQuota) {
    nextWave(world);
  }
}

function nextWave(world) {
  world.wave += 1;
  world.waveCollected = 0;
  world.waveQuota = WAVE.orbsToClear + world.wave * WAVE.orbsPerWave;
  world.waveTimer = 0;
  world.banner = `WAVE ${world.wave} — THE GARDEN DARKENS`;
  world.bannerTimer = WAVE.bannerTime;
  world.events.push('wave');
  if (world.thorns.length < THORN.maxOnScreen) spawnThorn(world);
}

function hurtMoth(world, cause) {
  const moth = world.moth;
  if (moth.invuln > 0 || moth.dashTime > 0) return;
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.shake = 14;
  world.deathCause = cause;
  burst(world, moth.x, moth.y, COLOURS.mothGlow, 26, 260);
  world.events.push('hit');
  if (world.lives <= 0) {
    world.status = 'over';
    world.best = Math.max(world.best, world.score);
    world.overReason = cause;
    world.events.push('gameover');
    return;
  }
  moth.invuln = MOTH.invulnAfterHit;
  addPopup(world, moth.x, moth.y - 30, cause, COLOURS.waspEye);
  // A hit blasts the wasps back so the player can breathe and see why.
  for (const wasp of world.wasps) {
    const dx = wasp.x - moth.x;
    const dy = wasp.y - moth.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 170) {
      wasp.x += (dx / d) * 130;
      wasp.y += (dy / d) * 130;
    }
  }
}

function dashKillCheck(world) {
  const moth = world.moth;
  for (let i = world.wasps.length - 1; i >= 0; i--) {
    const wasp = world.wasps[i];
    const d = Math.hypot(wasp.x - moth.x, wasp.y - moth.y);
    if (d < moth.r + wasp.r + 6) {
      world.wasps.splice(i, 1);
      const value = WASP.dashKillValue * multiplier(world);
      world.score += value;
      burst(world, wasp.x, wasp.y, COLOURS.waspSpike, 16, 240);
      addPopup(world, wasp.x, wasp.y - 12, `DASH +${value}`, COLOURS.waspSpike);
      world.events.push('dashkill');
    }
  }
}

export function updateWorld(world, input, dt) {
  world.events.length = 0;
  if (world.status !== 'playing') return;
  world.time += dt;
  world.waveTimer += dt;
  const moth = world.moth;

  // --- steering: same-frame, no acceleration lag on direction ---
  const steer = input.steer();
  moth.vx += steer.x * MOTH.accel * dt;
  moth.vy += steer.y * MOTH.accel * dt;
  const speed = Math.hypot(moth.vx, moth.vy);
  const cap = moth.dashTime > 0 ? MOTH.dashSpeed : MOTH.maxSpeed;
  if (speed > cap) {
    moth.vx = (moth.vx / speed) * cap;
    moth.vy = (moth.vy / speed) * cap;
  }
  moth.vx *= Math.pow(MOTH.drag, dt * 60);
  moth.vy *= Math.pow(MOTH.drag, dt * 60);
  moth.x += moth.vx * dt;
  moth.y += moth.vy * dt;
  moth.x = Math.max(MOTH.radius, Math.min(VIEW.width - MOTH.radius, moth.x));
  moth.y = Math.max(VIEW.hudHeight + MOTH.radius, Math.min(VIEW.height - MOTH.radius, moth.y));
  if (speed > 24) moth.angle = Math.atan2(moth.vy, moth.vx);
  moth.flap += dt * (10 + speed / 26);

  // --- dash: a burst with brief invulnerability, on a cooldown ---
  moth.dashCooldown = Math.max(0, moth.dashCooldown - dt);
  moth.dashTime = Math.max(0, moth.dashTime - dt);
  moth.invuln = Math.max(0, moth.invuln - dt);
  if (input.dashWanted() && moth.dashCooldown <= 0) {
    let dx = steer.x;
    let dy = steer.y;
    if (dx === 0 && dy === 0) {
      dx = Math.cos(moth.angle);
      dy = Math.sin(moth.angle);
    }
    moth.vx = dx * MOTH.dashSpeed;
    moth.vy = dy * MOTH.dashSpeed;
    moth.dashTime = MOTH.dashTime;
    moth.dashCooldown = MOTH.dashCooldown;
    moth.invuln = Math.max(moth.invuln, MOTH.dashInvuln);
    world.events.push('dash');
  }
  if (moth.dashTime > 0) dashKillCheck(world);

  // --- combo decay ---
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // --- spawning ---
  world.orbTimer -= dt;
  if (world.orbTimer <= 0 && world.orbs.length < ORB.maxOnScreen) {
    spawnOrb(world, false);
    world.orbTimer = ORB.spawnEvery;
  }
  world.goldenTimer -= dt;
  if (world.goldenTimer <= 0) {
    spawnOrb(world, true);
    world.goldenTimer = world.rng.range(16, 26);
  }
  world.waspTimer -= dt;
  if (world.waspTimer <= 0) {
    spawnWaspPattern(world);
    const interval = Math.max(
      WASP.spawnEveryMin,
      WASP.spawnEveryBase - world.wave * 0.22,
    );
    world.waspTimer = interval * world.rng.range(0.85, 1.2);
  }
  world.thornTimer -= dt;
  if (world.thornTimer <= 0 && world.thorns.length < THORN.maxOnScreen) {
    spawnThorn(world);
    world.thornTimer = world.rng.range(9, 14);
  }

  // --- orbs drift, age out, and get collected ---
  for (let i = world.orbs.length - 1; i >= 0; i--) {
    const orb = world.orbs[i];
    orb.age += dt;
    orb.x += orb.vx * dt;
    orb.y += orb.vy * dt;
    if (orb.x < 20 || orb.x > VIEW.width - 20) orb.vx *= -1;
    if (orb.y < VIEW.hudHeight + 20 || orb.y > VIEW.height - 20) orb.vy *= -1;
    if (orb.age > ORB.lifetime) {
      world.orbs.splice(i, 1);
      continue;
    }
    const d = Math.hypot(orb.x - moth.x, orb.y - moth.y);
    if (d < orb.r + MOTH.radius + 4) {
      world.orbs.splice(i, 1);
      collectOrb(world, orb);
      if (world.status !== 'playing') return;
    }
  }

  // --- wasps hunt, graze, and sting ---
  for (let i = world.wasps.length - 1; i >= 0; i--) {
    const wasp = world.wasps[i];
    wasp.age += dt;
    const dx = moth.x - wasp.x;
    const dy = moth.y - wasp.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (wasp.kind === 'chaser') {
      const turn = 2.4 * dt;
      const want = Math.atan2(dy, dx);
      let diff = want - wasp.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      wasp.angle += Math.max(-turn, Math.min(turn, diff));
      wasp.x += Math.cos(wasp.angle) * wasp.speed * dt;
      wasp.y += Math.sin(wasp.angle) * wasp.speed * dt;
    } else {
      wasp.phase += dt * 3;
      const sway = Math.sin(wasp.phase) * 70;
      wasp.x += (Math.cos(wasp.angle) * wasp.speed + Math.cos(wasp.angle + Math.PI / 2) * sway) * dt;
      wasp.y += (Math.sin(wasp.angle) * wasp.speed + Math.sin(wasp.angle + Math.PI / 2) * sway) * dt;
    }
    if (wasp.x < -60 || wasp.x > VIEW.width + 60 || wasp.y < VIEW.hudHeight - 60 || wasp.y > VIEW.height + 60) {
      world.wasps.splice(i, 1);
      continue;
    }
    if (!wasp.grazed && dist < WASP.grazeRadius && dist > MOTH.radius + wasp.r) {
      wasp.grazed = true;
      world.score += WASP.grazeValue;
      addPopup(world, moth.x, moth.y - 26, `GRAZE +${WASP.grazeValue}`, COLOURS.thornTip);
      world.events.push('graze');
    }
    if (dist < MOTH.radius + wasp.r - 2) {
      hurtMoth(world, 'Stung by a thornwasp!');
      if (world.status !== 'playing') return;
    }
  }

  // --- brambles sting on touch ---
  for (const thorn of world.thorns) {
    thorn.age += dt;
    const d = Math.hypot(thorn.x - moth.x, thorn.y - moth.y);
    if (d < thorn.r + MOTH.radius - 2) {
      hurtMoth(world, 'Caught in the brambles!');
      if (world.status !== 'playing') return;
    }
  }

  // --- motes drift, particles fade, popups rise ---
  for (const mote of world.motes) {
    mote.y -= mote.drift * dt;
    mote.phase += dt;
    if (mote.y < VIEW.hudHeight - 4) {
      mote.y = VIEW.height + 4;
      mote.x = world.rng.range(0, VIEW.width);
    }
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.popups.length - 1; i >= 0; i--) {
    const p = world.popups[i];
    p.life -= dt;
    p.y -= 34 * dt;
    if (p.life <= 0) world.popups.splice(i, 1);
  }

  world.shake = Math.max(0, world.shake - dt * 42);
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
}
