// The cast and the props, drawn with canvas paths: no image files, all original.
// Every sprite is drawn facing right in a box anchored at its ground point, and the
// running figures take a phase so their legs and arms swing with the run.

import { FIELD, PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The turkey, mid-run: fanned tail, plump body, bobbing head, legs a blur of effort. */
export function drawTurkey(ctx, x, groundY, phase, opts = {}) {
  const ducking = opts.ducking ?? false;
  const airborne = opts.airborne ?? false;
  const blink = opts.invulnerable && Math.floor(opts.time * 14) % 2 === 0;
  const bodyY = groundY - (ducking ? 30 : 46) + (airborne ? 0 : Math.abs(Math.sin(phase)) * -3);
  const lean = ducking ? 0.35 : 0.12;
  ctx.save();
  ctx.translate(x, 0);
  if (blink) ctx.globalAlpha = 0.35;

  // Legs: two orange sticks trading strides (tucked away when ducking or flying).
  ctx.strokeStyle = PALETTE.beak;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (!ducking) {
    const stride = airborne ? 0.4 : Math.sin(phase) * 16;
    ctx.beginPath();
    ctx.moveTo(44, bodyY + 22);
    ctx.lineTo(44 + stride, groundY - (airborne ? 22 : 0));
    ctx.moveTo(60, bodyY + 22);
    ctx.lineTo(60 - stride, groundY - (airborne ? 30 : 0));
    ctx.stroke();
  }

  // Tail fan: five feathers in autumn colours, spread behind.
  const fanX = 16;
  const fanY = bodyY + 2;
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.42 + lean * 0.4;
    ctx.save();
    ctx.translate(fanX, fanY);
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.tail[i];
    ctx.beginPath();
    ctx.ellipse(-24, 0, 27, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 230, 170, 0.75)';
    ctx.beginPath();
    ctx.ellipse(-38, 0, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body: a plump teardrop, breast forward.
  ctx.save();
  ctx.translate(52, bodyY);
  ctx.rotate(lean * 0.5);
  const grad = ctx.createLinearGradient(0, -30, 0, 30);
  grad.addColorStop(0, PALETTE.turkeyLight);
  grad.addColorStop(1, PALETTE.turkeyBody);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 30, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping when airborne.
  const flap = airborne ? Math.sin(phase * 3.2) * 0.7 - 0.4 : Math.sin(phase) * 0.12;
  ctx.save();
  ctx.translate(-4, -2);
  ctx.rotate(flap);
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(2, 6, 24, 13, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Neck and head, stretched ahead when ducking for its life.
  const headX = ducking ? 108 : 92;
  const headY = bodyY - (ducking ? 8 : 30) + (airborne ? 0 : Math.sin(phase * 2) * 2);
  ctx.strokeStyle = PALETTE.head;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(76, bodyY - 12);
  ctx.quadraticCurveTo(headX - 8, headY + 10, headX, headY);
  ctx.stroke();
  ellipse(ctx, headX, headY, 15, 13, PALETTE.head);
  // Beak, wattle and snood: unmistakably a turkey.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(headX + 12, headY - 3);
  ctx.lineTo(headX + 28, headY + 2);
  ctx.lineTo(headX + 12, headY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(headX + 10, headY + 11, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY - 12, 3.4, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // A wide, determined eye.
  ellipse(ctx, headX + 4, headY - 3, 3.4, 3.4, PALETTE.ink);
  ctx.restore();
}

/** The farmer, mid-chase: plaid shirt, overalls, straw hat, and opinions about dinner. */
export function drawFarmer(ctx, x, groundY, phase, opts = {}) {
  const throwing = (opts.throwArm ?? 0) > 0;
  const bodyY = groundY - 96 + Math.abs(Math.sin(phase)) * -4;
  ctx.save();
  ctx.translate(x, 0);
  // Legs in denim, pumping.
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const stride = Math.sin(phase) * 20;
  ctx.beginPath();
  ctx.moveTo(6, bodyY + 52);
  ctx.lineTo(2 + stride, groundY);
  ctx.moveTo(22, bodyY + 52);
  ctx.lineTo(26 - stride, groundY);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-2 + stride, groundY - 7, 18, 7);
  ctx.fillRect(22 - stride, groundY - 7, 18, 7);
  // Overalls over a plaid-red shirt.
  ctx.fillStyle = PALETTE.farmerPants;
  ctx.fillRect(-8, bodyY + 16, 44, 40);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-12, bodyY - 18, 52, 38);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(-12 + i * 18, bodyY - 18, 3, 38);
  // Arms: one pumping, the other raised with the carving knife when throwing.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-6, bodyY - 8);
  ctx.lineTo(-16, bodyY + 22 + Math.sin(phase) * 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(34, bodyY - 8);
  if (throwing) {
    ctx.lineTo(58, bodyY - 30);
    ctx.stroke();
    drawKnife(ctx, 66, bodyY - 34, -0.5);
  } else {
    ctx.lineTo(46, bodyY + 22 - Math.sin(phase) * 10);
    ctx.stroke();
  }
  // Head: sunburnt, moustached, under a straw hat.
  ellipse(ctx, 14, bodyY - 34, 16, 17, PALETTE.farmerSkin);
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(2, bodyY - 26, 24, 6); // moustache
  ellipse(ctx, 8, bodyY - 40, 2.6, 2.6, PALETTE.ink);
  ellipse(ctx, 22, bodyY - 40, 2.6, 2.6, PALETTE.ink);
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(14, bodyY - 48, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(0, bodyY - 62, 28, 15);
  ctx.restore();
}

/** A carving knife, point forward. Spun by its caller when flying. */
export function drawKnife(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.lineTo(14, -6);
  ctx.quadraticCurveTo(30, -2, 32, 4);
  ctx.lineTo(-26, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-40, -5, 15, 11);
  ctx.restore();
}

/** A hot oven, door ajar, fire glowing inside: the fate the turkey is outrunning. */
export function drawOven(ctx, x, groundY, time) {
  const w = 118;
  const h = 104;
  const top = groundY - h;
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(0, top, w, h);
  ctx.fillStyle = '#2c2f34';
  ctx.fillRect(0, top, w, 16); // stovetop
  ctx.fillStyle = '#22252a';
  ctx.fillRect(14, top - 14, 14, 14); // chimney pipe
  const flicker = 0.75 + Math.sin(time * 11) * 0.25;
  ctx.fillStyle = `rgba(255, 122, 38, ${0.25 * flicker})`;
  ctx.fillRect(14, top - 30, 14, 18); // chimney glow-smoke base
  // Door with a fire-lit window.
  ctx.fillStyle = '#22252a';
  ctx.fillRect(14, top + 26, w - 28, 62);
  const fire = ctx.createLinearGradient(0, top + 88, 0, top + 26);
  fire.addColorStop(0, '#ff5a1a');
  fire.addColorStop(0.6, PALETTE.ovenGlow);
  fire.addColorStop(1, '#ffc23c');
  ctx.fillStyle = fire;
  ctx.fillRect(22, top + 34, w - 44, 46);
  ctx.fillStyle = 'rgba(58, 36, 16, 0.85)';
  ctx.fillRect(22, top + 54, w - 44, 5);
  ctx.fillRect(52, top + 34, 5, 46);
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(10, top + 20, w - 20, 5); // handle
  ctx.restore();
}

/** A golden corn cob, husk peeled back: score, and a few seconds of safety. */
export function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 3);
  ctx.rotate(Math.sin(bob * 0.7) * 0.15);
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.ellipse(-8, 10, 6, 14, 0.5, 0, Math.PI * 2);
  ctx.ellipse(8, 10, 6, 14, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, -2, 10, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(184, 134, 11, 0.6)';
  ctx.lineWidth = 1.4;
  for (let r = -10; r <= 10; r += 5) {
    ctx.beginPath();
    ctx.moveTo(-9, r);
    ctx.lineTo(9, r);
    ctx.stroke();
  }
  ctx.restore();
}

/** The ground obstacles of the farm, by kind. */
export function drawObstacle(ctx, kind, x, groundY, time) {
  if (kind === 'oven') {
    drawOven(ctx, x, groundY, time);
    return;
  }
  ctx.save();
  ctx.translate(x, groundY);
  if (kind === 'fence') {
    ctx.fillStyle = '#9c6a34';
    ctx.fillRect(6, -62, 10, 62);
    ctx.fillRect(66, -62, 10, 62);
    ctx.fillStyle = '#b57e3e';
    ctx.fillRect(0, -52, 84, 12);
    ctx.fillRect(0, -28, 84, 12);
  } else if (kind === 'haybale') {
    const g = ctx.createLinearGradient(0, -66, 0, 0);
    g.addColorStop(0, '#f0c95c');
    g.addColorStop(1, '#d9a83c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(38, -33, 38, 33, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(146, 106, 24, 0.55)';
    ctx.lineWidth = 3;
    for (const r of [24, 15, 7]) {
      ctx.beginPath();
      ctx.ellipse(38, -33, r, r * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'pumpkin') {
    ctx.fillStyle = '#e8761e';
    ctx.beginPath();
    ctx.ellipse(31, -24, 31, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 74, 10, 0.6)';
    ctx.lineWidth = 2.4;
    for (const dx of [-18, -6, 6, 18]) {
      ctx.beginPath();
      ctx.ellipse(31 + dx * 0.4, -24, Math.abs(dx) + 6, 23, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5f7a2e';
    ctx.fillRect(27, -54, 8, 9);
  } else {
    // A crate stencilled with the dinner menu, worse luck.
    ctx.fillStyle = '#a5713a';
    ctx.fillRect(0, -58, 70, 58);
    ctx.strokeStyle = '#7d5226';
    ctx.lineWidth = 5;
    ctx.strokeRect(3, -55, 64, 52);
    ctx.beginPath();
    ctx.moveTo(3, -55);
    ctx.lineTo(67, -3);
    ctx.moveTo(67, -55);
    ctx.lineTo(3, -3);
    ctx.stroke();
    ctx.fillStyle = 'rgba(58, 36, 16, 0.8)';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DINNER', 35, -24);
  }
  ctx.restore();
}

/** The Freedom Gate at the forest's edge: two posts, a wreath, and open sky beyond. */
export function drawGate(ctx, x, groundY, time) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(-8, -190, 14, 190);
  ctx.fillRect(120, -190, 14, 190);
  ctx.fillRect(-14, -198, 154, 14);
  // A harvest wreath, and light spilling through.
  const glow = ctx.createLinearGradient(0, -190, 0, 0);
  glow.addColorStop(0, 'rgba(255, 240, 190, 0.5)');
  glow.addColorStop(1, 'rgba(255, 240, 190, 0.05)');
  ctx.fillStyle = glow;
  ctx.fillRect(6, -184, 114, 184);
  ctx.strokeStyle = '#5f9e3a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(63, -160, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.wattle;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + time * 0.3;
    ctx.beginPath();
    ctx.ellipse(63 + Math.cos(a) * 20, -160 + Math.sin(a) * 20, 4.4, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const GROUND_Y = FIELD.groundY;
