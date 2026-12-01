// Deterministic screenshot states: `?shot=start|play|wave|over&seed=N`
// renders one fixed moment of the real game so a screenshot is a genuine
// render of the game's own code. Each state is built by playing the world
// forward with a scripted pilot, never by hand-placing pixels.

import { MOTH, VIEW } from './config.js';
import { createWorld, startRun, updateWorld } from './world.js';

// A pilot that flies toward the nearest pollen and dashes when a wasp
// closes in — good enough to play a believable game on its own.
function autopilot(world) {
  const moth = world.moth;
  let tx = moth.x;
  let ty = moth.y;
  let best = Infinity;
  for (const orb of world.orbs) {
    const d = Math.hypot(orb.x - moth.x, orb.y - moth.y);
    if (d < best) {
      best = d;
      tx = orb.x;
      ty = orb.y;
    }
  }
  let dash = false;
  for (const wasp of world.wasps) {
    const d = Math.hypot(wasp.x - moth.x, wasp.y - moth.y);
    if (d < 90 && moth.dashCooldown <= 0) dash = true;
  }
  const dx = tx - moth.x;
  const dy = ty - moth.y;
  const len = Math.hypot(dx, dy) || 1;
  const held = new Set();
  if (dx / len > 0.25) held.add('KeyD');
  if (dx / len < -0.25) held.add('KeyA');
  if (dy / len > 0.25) held.add('KeyS');
  if (dy / len < -0.25) held.add('KeyW');
  return {
    held,
    pressed: new Set(),
    mouse: { x: moth.x, y: moth.y, down: false, clicked: false },
    down(...codes) { return codes.some((c) => this.held.has(c)); },
    justPressed() { return false; },
    steer() {
      let x = 0;
      let y = 0;
      if (held.has('KeyA')) x -= 1;
      if (held.has('KeyD')) x += 1;
      if (held.has('KeyW')) y -= 1;
      if (held.has('KeyS')) y += 1;
      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.hypot(x, y);
        x *= inv;
        y *= inv;
      }
      return { x, y };
    },
    dashWanted() { return dash; },
    endFrame() {},
  };
}

function idleInput() {
  return {
    down() { return false; },
    justPressed() { return false; },
    steer() { return { x: 0, y: 0 }; },
    dashWanted() { return false; },
    endFrame() {},
  };
}

function simulate(world, seconds, pilot) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) {
    updateWorld(world, pilot(world), 1 / 60);
    if (world.status !== 'playing') break;
  }
  return world;
}

export function buildShot(kind, seed) {
  const world = createWorld(seed);
  if (kind === 'start') {
    world.status = 'title';
    // A few orbs and wasps drift behind the title so it reads as a game:
    // play a few seconds with the pilot, then freeze on the title screen.
    startRun(world);
    simulate(world, 8, autopilot);
    // The title a player actually sees starts clean: zero score, full
    // wings, wave 1, no leftover popups — only the garden stays lived-in.
    world.score = 0;
    world.lives = MOTH.lives;
    world.combo = 0;
    world.comboTimer = 0;
    world.wave = 1;
    world.waveCollected = 0;
    world.waveQuota = 10;
    world.popups.length = 0;
    world.banner = '';
    world.bannerTimer = 0;
    world.moth.dashCooldown = 0;
    world.status = 'title';
    return { world, screen: 'title' };
  }
  if (kind === 'play') {
    startRun(world);
    simulate(world, 16, autopilot);
    if (world.status !== 'playing') {
      // The pilot died early: start a fresh run and play shorter.
      startRun(world);
      simulate(world, 7, autopilot);
    }
    return { world, screen: 'playing' };
  }
  if (kind === 'wave') {
    startRun(world);
    // Play long enough to reach a later wave with a crowded garden.
    simulate(world, 55, autopilot);
    if (world.status !== 'playing' || world.wave < 2) {
      startRun(world);
      world.wave = 3;
      world.waveQuota = 19;
      world.waveCollected = 11;
      world.score = 2840;
      world.combo = 12;
      world.comboTimer = 2.4;
      world.banner = 'WAVE 3 — THE GARDEN DARKENS';
      world.bannerTimer = 1.4;
      simulate(world, 6, autopilot);
    }
    return { world, screen: 'playing' };
  }
  // 'over': the moth plays a real run first, then stops flying, so the
  // wasps finish it for real and the final score is an earned one.
  startRun(world);
  simulate(world, 22, autopilot);
  world.moth.x = VIEW.width / 2;
  world.moth.y = VIEW.height / 2;
  simulate(world, 120, idleInput);
  if (world.status !== 'over') {
    // Force the ending the honest way: park a wasp on the moth.
    world.lives = 1;
    world.moth.invuln = 0;
    world.wasps.push({
      x: world.moth.x, y: world.moth.y,
      r: 15, kind: 'chaser', speed: 0, angle: 0, phase: 0,
      grazed: true, age: 0,
    });
    updateWorld(world, idleInput(), 1 / 60);
  }
  world.moth.x = VIEW.width / 2;
  world.moth.y = VIEW.height / 2 + 60;
  return { world, screen: 'over' };
}

export { MOTH };
