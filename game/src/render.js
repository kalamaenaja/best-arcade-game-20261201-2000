// Every pixel of Glowmoth, drawn on one canvas. The HUD is drawn here
// too, so a screenshot always shows the same screen the player sees:
// score across the top, wing-lives in the top-left corner, the wave
// number top-right, and the game-over screen with its final score.

import { COLOURS, COMBO, MOTH, VIEW } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glowCircle(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawMoth(ctx, moth, time) {
  const flap = Math.sin(moth.flap) * 0.9;
  ctx.save();
  ctx.translate(moth.x, moth.y);
  ctx.rotate(moth.angle + Math.PI / 2);
  if (moth.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  glowCircle(ctx, 0, 0, 44, COLOURS.mothGlow, 0.5);
  // Wings: two ellipses that flap around the body.
  ctx.fillStyle = COLOURS.mothWing;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap * 0.45));
    ctx.beginPath();
    ctx.ellipse(side * 13, -2, 15, 9, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body and head.
  ctx.fillStyle = COLOURS.mothBody;
  ctx.beginPath();
  ctx.ellipse(0, 2, 6, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -13, 5, 0, Math.PI * 2);
  ctx.fill();
  // Antennae.
  ctx.strokeStyle = COLOURS.mothWing;
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 2, -16);
    ctx.quadraticCurveTo(side * 9, -24, side * 12, -30);
    ctx.stroke();
  }
  // Eyes.
  ctx.fillStyle = '#241a00';
  ctx.beginPath();
  ctx.arc(-2.4, -14, 1.5, 0, Math.PI * 2);
  ctx.arc(2.4, -14, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWasp(ctx, wasp, time) {
  ctx.save();
  ctx.translate(wasp.x, wasp.y);
  ctx.rotate(wasp.angle);
  glowCircle(ctx, 0, 0, 34, COLOURS.waspSpike, 0.35);
  // Spikes around a dark body.
  ctx.fillStyle = COLOURS.waspSpike;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.sin(time * 6 + wasp.phase) * 0.08;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
    ctx.lineTo(Math.cos(a + 0.22) * 10, Math.sin(a + 0.22) * 10);
    ctx.lineTo(Math.cos(a + 0.11) * 21, Math.sin(a + 0.11) * 21);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = COLOURS.waspBody;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  // Stripes and eyes.
  ctx.strokeStyle = COLOURS.waspSpike;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0.4, Math.PI - 0.4);
  ctx.stroke();
  ctx.fillStyle = COLOURS.waspEye;
  ctx.beginPath();
  ctx.arc(7, -4, 2.2, 0, Math.PI * 2);
  ctx.arc(7, 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawThorn(ctx, thorn, time) {
  const pulse = 1 + Math.sin(time * 2.4 + thorn.phase) * 0.08;
  ctx.save();
  ctx.translate(thorn.x, thorn.y);
  ctx.scale(pulse, pulse);
  glowCircle(ctx, 0, 0, 30, COLOURS.thorn, 0.4);
  ctx.fillStyle = COLOURS.thorn;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + thorn.phase * 0.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    ctx.lineTo(Math.cos(a + 0.3) * 6, Math.sin(a + 0.3) * 6);
    ctx.lineTo(Math.cos(a + 0.15) * 17, Math.sin(a + 0.15) * 17);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = COLOURS.thornTip;
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOrb(ctx, orb, time) {
  const bob = Math.sin(time * 2 + orb.phase) * 2;
  const blink = orb.age > 11 ? (Math.floor(time * 6) % 2 === 0 ? 0.35 : 1) : 1;
  ctx.save();
  ctx.globalAlpha = blink;
  glowCircle(ctx, orb.x, orb.y + bob, orb.golden ? 34 : 26, orb.golden ? COLOURS.golden : COLOURS.orb, 0.75);
  ctx.fillStyle = orb.golden ? COLOURS.golden : COLOURS.orb;
  ctx.beginPath();
  ctx.arc(orb.x, orb.y + bob, orb.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOURS.orbCore;
  ctx.beginPath();
  ctx.arc(orb.x - 3, orb.y + bob - 3, 4.5, 0, Math.PI * 2);
  ctx.fill();
  if (orb.golden) {
    ctx.strokeStyle = COLOURS.orbCore;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y + bob, orb.r + 5, time * 1.5, time * 1.5 + Math.PI * 1.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWingIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? COLOURS.mothWing : 'rgba(255,243,176,0.18)';
  ctx.beginPath();
  ctx.ellipse(-5, 0, 7, 4.5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(5, 0, 7, 4.5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = filled ? COLOURS.mothBody : 'rgba(255,217,77,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 2.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  const mult = 1 + Math.min(Math.floor(world.combo / COMBO.step), COMBO.cap - 1);
  ctx.save();
  // HUD band.
  ctx.fillStyle = 'rgba(8,10,32,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.hudHeight);
  ctx.fillStyle = 'rgba(255,233,168,0.25)';
  ctx.fillRect(0, VIEW.hudHeight - 2, VIEW.width, 2);

  // Lives (wings) top-left.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLOURS.hudInk;
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('LIVES', 24, 20);
  for (let i = 0; i < MOTH.lives; i++) {
    drawWingIcon(ctx, 44 + i * 34, 44, i < world.lives);
  }

  // Score top-centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.hudInk;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('S C O R E', VIEW.width / 2, 16);
  ctx.fillStyle = COLOURS.scoreInk;
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW.width / 2, 42);
  if (world.combo >= COMBO.step) {
    ctx.fillStyle = COLOURS.golden;
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.fillText(`COMBO x${mult}  ·  ${world.combo} in a row`, VIEW.width / 2, 60 - 4);
  }

  // Wave top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLOURS.hudInk;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('W A V E', VIEW.width - 24, 16);
  ctx.fillStyle = COLOURS.scoreInk;
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillText(String(world.wave), VIEW.width - 24, 42);

  // Wave progress + dash cooldown, bottom-left and bottom-right.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,233,168,0.75)';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText(`POLLEN  ${world.waveCollected}/${world.waveQuota}`, 24, VIEW.height - 16);
  ctx.fillStyle = 'rgba(255,233,168,0.18)';
  roundRect(ctx, 150, VIEW.height - 24, 120, 8, 4);
  ctx.fill();
  ctx.fillStyle = COLOURS.orb;
  roundRect(ctx, 150, VIEW.height - 24, 120 * (world.waveCollected / world.waveQuota), 8, 4);
  ctx.fill();

  const dashReady = world.moth.dashCooldown <= 0;
  ctx.textAlign = 'right';
  ctx.fillStyle = dashReady ? COLOURS.orb : 'rgba(255,233,168,0.45)';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText(dashReady ? 'DASH READY  [SPACE / CLICK]' : 'DASH …', VIEW.width - 24, VIEW.height - 16);
  ctx.restore();
}

function drawBanner(ctx, world) {
  if (world.bannerTimer <= 0 || !world.banner) return;
  const alpha = Math.min(1, world.bannerTimer / 0.5);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(world.banner, VIEW.width / 2 + 3, 133);
  ctx.fillStyle = COLOURS.banner;
  ctx.fillText(world.banner, VIEW.width / 2, 130);
  ctx.restore();
}

function drawTitle(ctx, world, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,26,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glow = 0.7 + Math.sin(time * 2) * 0.3;
  ctx.globalAlpha = glow;
  glowCircle(ctx, VIEW.width / 2, 218, 190, COLOURS.mothGlow, 0.5);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLOURS.mothGlow;
  ctx.font = 'bold 84px Verdana, sans-serif';
  ctx.fillText('GLOWMOTH', VIEW.width / 2, 210);
  ctx.fillStyle = COLOURS.hudInk;
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('— L A N T E R N   R U N —', VIEW.width / 2, 262);
  ctx.fillStyle = '#e8e2ff';
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('Steer the glowmoth. Gather golden pollen. Dodge the thornwasps.', VIEW.width / 2, 322);
  ctx.fillText('Chain pollen without a sting to raise your combo. Dash straight', VIEW.width / 2, 352);
  ctx.fillText('through a wasp to shatter it — but a dash spent is a dash gone.', VIEW.width / 2, 382);
  ctx.fillStyle = COLOURS.scoreInk;
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.fillText('WASD / ARROWS — fly      SPACE / CLICK — dash', VIEW.width / 2, 448);
  ctx.fillText('P — pause      M — mute', VIEW.width / 2, 478);
  const pulse = 0.65 + Math.sin(time * 3.2) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLOURS.mothGlow;
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('PRESS ENTER TO FLY', VIEW.width / 2, 552);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    ctx.fillStyle = COLOURS.hudInk;
    ctx.font = 'bold 17px Verdana, sans-serif';
    ctx.fillText(`BEST  ${String(world.best).padStart(6, '0')}`, VIEW.width / 2, 606);
  }
  ctx.restore();
}

function drawGameOver(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,4,20,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLOURS.waspEye;
  ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.fillText('GAME OVER', VIEW.width / 2, 190);
  ctx.fillStyle = '#ffd9de';
  ctx.font = '22px Verdana, sans-serif';
  ctx.fillText(world.overReason || 'The light went out.', VIEW.width / 2, 248);
  ctx.fillStyle = COLOURS.hudInk;
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText('F I N A L   S C O R E', VIEW.width / 2, 316);
  ctx.fillStyle = COLOURS.scoreInk;
  ctx.font = 'bold 72px Verdana, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW.width / 2, 380);
  ctx.fillStyle = COLOURS.hudInk;
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText(`WAVE ${world.wave}  ·  BEST ${String(world.best).padStart(6, '0')}`, VIEW.width / 2, 448);
  const pulse = 0.65 + Math.sin(world.time * 3.2) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLOURS.mothGlow;
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillText('PRESS R FOR AN INSTANT RESTART', VIEW.width / 2, 528);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,26,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLOURS.scoreInk;
  ctx.font = 'bold 48px Verdana, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2 - 10);
  ctx.fillStyle = COLOURS.hudInk;
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('Press P to keep flying', VIEW.width / 2, VIEW.height / 2 + 40);
  ctx.restore();
}

export function drawWorld(ctx, world, screen) {
  const time = world.time;
  ctx.save();
  if (world.shake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * world.shake,
      (Math.random() - 0.5) * world.shake,
    );
  }
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, COLOURS.skyTop);
  sky.addColorStop(1, COLOURS.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);

  // Drifting pollen motes, the garden's wallpaper.
  ctx.fillStyle = 'rgba(255,233,168,0.5)';
  for (const mote of world.motes) {
    ctx.globalAlpha = 0.25 + Math.sin(mote.phase) * 0.2;
    ctx.beginPath();
    ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const thorn of world.thorns) drawThorn(ctx, thorn, time);
  for (const orb of world.orbs) drawOrb(ctx, orb, time);
  for (const wasp of world.wasps) drawWasp(ctx, wasp, time);
  if (screen !== 'title') drawMoth(ctx, world.moth, time);

  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of world.popups) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.colour;
    ctx.font = 'bold 17px Verdana, sans-serif';
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawHud(ctx, world);
  drawBanner(ctx, world);
  if (screen === 'title') drawTitle(ctx, world, time);
  if (screen === 'over') drawGameOver(ctx, world);
  if (screen === 'paused') drawPaused(ctx);
}
