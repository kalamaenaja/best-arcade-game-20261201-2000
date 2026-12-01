// Glowmoth — Lantern Run: boot, the frame loop, and the screens.
// The game lives in four states — title, playing, paused, game over —
// and every transition is instant: Enter starts, R restarts from game
// over in the same frame, P pauses. A `?shot=` query renders one
// deterministic moment for screenshots and then stops the loop.

import { VIEW } from './config.js';
import { SoundEngine } from './audio.js';
import { Input } from './input.js';
import { drawWorld } from './render.js';
import { buildShot } from './shots.js';
import { createWorld, startRun, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const sound = new SoundEngine();
const input = new Input(canvas);
const params = new URLSearchParams(window.location.search);
const shotKind = params.get('shot');
const shotSeed = Number(params.get('seed') || '7') || 7;

let world = createWorld(shotSeed);
let screen = 'title';

function playEventSounds() {
  for (const event of world.events) {
    if (event === 'collect') sound.collect(world.combo);
    else if (event === 'golden') sound.golden();
    else if (event === 'dash') sound.dash();
    else if (event === 'dashkill') sound.dashKill();
    else if (event === 'graze') sound.graze();
    else if (event === 'hit') sound.hit();
    else if (event === 'wave') sound.wave();
    else if (event === 'gameover') sound.gameOver();
    else if (event === 'start') sound.start();
  }
}

function render() {
  drawWorld(ctx, world, screen);
}

function frame(now, last) {
  const dt = Math.min(0.05, Math.max(0.0001, (now - last) / 1000));
  if (screen === 'title') {
    world.time += dt;
    if (input.justPressed('Enter', 'Space')) {
      sound.unlock();
      startRun(world);
      screen = 'playing';
    }
  } else if (screen === 'playing') {
    if (input.justPressed('KeyP', 'Escape')) {
      screen = 'paused';
    } else {
      updateWorld(world, input, dt);
      playEventSounds();
      if (world.status === 'over') screen = 'over';
    }
  } else if (screen === 'paused') {
    if (input.justPressed('KeyP', 'Escape', 'Enter')) screen = 'playing';
  } else if (screen === 'over') {
    world.time += dt;
    if (input.justPressed('KeyR', 'Enter', 'Space')) {
      sound.unlock();
      startRun(world);
      screen = 'playing';
    }
  }
  if (input.justPressed('KeyM')) sound.toggleMute();
  render();
  input.endFrame();
  return now;
}

if (shotKind) {
  // Screenshot mode: build the fixed moment and render it once.
  const shot = buildShot(shotKind, shotSeed);
  world = shot.world;
  screen = shot.screen;
  render();
  document.title = `Glowmoth — shot ${shotKind}`;
} else {
  let last = performance.now();
  const loop = (now) => {
    last = frame(now, last);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// Exposed for play-testing in a headless browser: the live state, the
// screen name, and the same start/restart the keys trigger.
window.__glowmoth = {
  get world() { return world; },
  get screen() { return screen; },
  start() {
    sound.unlock();
    startRun(world);
    screen = 'playing';
  },
  restart() {
    startRun(world);
    screen = 'playing';
  },
};
