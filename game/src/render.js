// Painting: the autumn world in three parallax layers, the cast, the HUD and the
// screens. Everything is drawn in the fixed 1280x720 logical field and scaled to
// the window. The animation clock is the world's own elapsed time, so a staged
// screenshot scene always paints the same frame.

import { ESCAPE_METRES, FARMER, FIELD, FONT, PALETTE, STAGES, TURKEY } from './config.js';
import { drawCorn, drawFarmer, drawGate, drawKnife, drawObstacle, drawTurkey } from './sprites.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const W = FIELD.width;
const H = FIELD.height;
const GY = FIELD.groundY;

/** A stable 0..1 hash of an integer, for scattering decor without a random call. */
function hash(n) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 13;
  return ((x * 2246822519) >>> 0) / 4294967296;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offX = 0;
  let offY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / W, canvas.height / H);
    offX = (canvas.width - W * scale) / 2;
    offY = (canvas.height - H * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function drawSky(stage, time) {
    const g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, stage.sky[0]);
    g.addColorStop(0.55, stage.sky[1]);
    g.addColorStop(1, stage.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, GY + 2);
    // A low, fat harvest sun.
    const sunX = W - 210;
    const sunY = 128 + Math.sin(time * 0.3) * 4;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 130);
    glow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
    glow.addColorStop(0.35, 'rgba(255, 205, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
    ctx.fillStyle = '#ffedb5';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFarLayer(state, stage) {
    const off = state.scroll * 0.22;
    ctx.fillStyle = stage.farHill;
    ctx.beginPath();
    ctx.moveTo(0, GY);
    for (let x = 0; x <= W; x += 32) {
      const y = GY - 120 - Math.sin((x + off) * 0.004) * 42 - Math.sin((x + off) * 0.011) * 16;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, GY);
    ctx.closePath();
    ctx.fill();
    // Distant tree line.
    ctx.fillStyle = stage.hill;
    const spacing = 150;
    const first = -Math.floor(off / spacing) - 1;
    for (let i = first; i < first + W / spacing + 2; i += 1) {
      const x = i * spacing - (off % spacing) + hash(i) * 60;
      const h = 52 + hash(i + 99) * 40;
      ctx.beginPath();
      ctx.ellipse(x, GY - 108 - h * 0.4, 30 + hash(i + 7) * 16, h * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMidDecor(ctx2, kind, x, stageIndex) {
    if (kind < 0.34) {
      // An autumn tree, heavy with orange.
      ctx2.fillStyle = '#6e4520';
      ctx2.fillRect(x - 5, GY - 92, 10, 92);
      const colours = ['#d2691e', '#e8a33c', '#b3541e'];
      for (let j = 0; j < 3; j += 1) {
        ctx2.fillStyle = colours[j];
        ctx2.beginPath();
        ctx2.ellipse(x + (j - 1) * 22, GY - 118 - (j === 1 ? 16 : 0), 30, 26, 0, 0, Math.PI * 2);
        ctx2.fill();
      }
    } else if (kind < 0.55) {
      // A split-rail fence stretch.
      ctx2.fillStyle = '#8a5a2b';
      for (let p = 0; p < 3; p += 1) ctx2.fillRect(x + p * 52, GY - 56, 7, 56);
      ctx2.fillRect(x - 4, GY - 50, 160, 7);
      ctx2.fillRect(x - 4, GY - 28, 160, 7);
    } else if (kind < 0.78 && stageIndex >= 1) {
      // A red barn with a gambrel roof.
      ctx2.fillStyle = '#a83e2a';
      ctx2.fillRect(x - 56, GY - 118, 112, 118);
      ctx2.fillStyle = '#7d2c1e';
      ctx2.beginPath();
      ctx2.moveTo(x - 66, GY - 118);
      ctx2.lineTo(x - 30, GY - 158);
      ctx2.lineTo(x + 30, GY - 158);
      ctx2.lineTo(x + 66, GY - 118);
      ctx2.closePath();
      ctx2.fill();
      ctx2.strokeStyle = '#f3e2c7';
      ctx2.lineWidth = 4;
      ctx2.strokeRect(x - 20, GY - 74, 40, 74);
      ctx2.beginPath();
      ctx2.moveTo(x - 20, GY - 74);
      ctx2.lineTo(x + 20, GY);
      ctx2.moveTo(x + 20, GY - 74);
      ctx2.lineTo(x - 20, GY);
      ctx2.stroke();
    } else if (stageIndex >= 2) {
      // The farmhouse: lit windows, smoking chimney, menace.
      ctx2.fillStyle = '#8a6a48';
      ctx2.fillRect(x - 70, GY - 132, 140, 132);
      ctx2.fillStyle = '#5d4028';
      ctx2.beginPath();
      ctx2.moveTo(x - 82, GY - 132);
      ctx2.lineTo(x, GY - 178);
      ctx2.lineTo(x + 82, GY - 132);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillStyle = '#6e5638';
      ctx2.fillRect(x + 34, GY - 186, 16, 34);
      ctx2.fillStyle = '#ffd83c';
      ctx2.fillRect(x - 48, GY - 104, 24, 24);
      ctx2.fillRect(x + 22, GY - 104, 24, 24);
    } else {
      // A scarecrow, pointing the way out (he is on the turkey's side).
      ctx2.strokeStyle = '#7d5226';
      ctx2.lineWidth = 7;
      ctx2.beginPath();
      ctx2.moveTo(x, GY - 108);
      ctx2.lineTo(x, GY);
      ctx2.moveTo(x - 34, GY - 84);
      ctx2.lineTo(x + 34, GY - 92);
      ctx2.stroke();
      ctx2.fillStyle = '#b3402f';
      ctx2.fillRect(x - 15, GY - 104, 30, 42);
      ctx2.fillStyle = PALETTE.farmerHat;
      ctx2.beginPath();
      ctx2.ellipse(x, GY - 112, 20, 5, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillRect(x - 9, GY - 126, 18, 13);
    }
  }

  function drawMidLayer(state, stageIndex) {
    const off = state.scroll * 0.55;
    const spacing = 470;
    const first = Math.floor(off / spacing) - 1;
    ctx.fillStyle = STAGES[stageIndex].hill;
    ctx.fillRect(0, GY - 6, W, 8);
    for (let i = first; i < first + W / spacing + 3; i += 1) {
      const x = i * spacing - off + hash(i * 3 + 1) * 130;
      drawMidDecor(ctx, hash(i * 7 + 2), x, stageIndex);
    }
  }

  function drawGround(state, stage, stageIndex) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GY, W, H - GY);
    ctx.fillStyle = stage.groundDark;
    const off = state.scroll % 92;
    for (let x = -off; x < W; x += 92) {
      ctx.beginPath();
      ctx.ellipse(x + 30, GY + 34 + hash(Math.floor((state.scroll + x) / 92)) * 40, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stageIndex === 2) {
      // Kitchen-yard tiles racing past underfoot.
      ctx.fillStyle = 'rgba(255, 240, 210, 0.14)';
      const tOff = state.scroll % 64;
      for (let x = -tOff; x < W; x += 64) ctx.fillRect(x, GY, 30, 5);
    } else {
      // A worn dirt path.
      ctx.fillStyle = 'rgba(255, 225, 160, 0.18)';
      ctx.fillRect(0, GY, W, 9);
    }
  }

  function drawLeaves(state) {
    for (let i = 0; i < 22; i += 1) {
      const fall = 26 + hash(i) * 30;
      const drift = 60 + hash(i + 40) * 90;
      const x = ((i * 379 - state.elapsed * drift) % (W + 60) + W + 60) % (W + 60) - 30;
      const y = (i * 173 + state.elapsed * fall) % (GY - 40);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(state.elapsed * (1 + hash(i + 9)) + i);
      ctx.fillStyle = PALETTE.tail[i % PALETTE.tail.length];
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      if (!p.active) continue;
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      if (p.kind === 'feather') {
        ctx.fillStyle = '#f3e2c7';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 1.6, p.size * 0.7, p.life * 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = PALETTE.corn;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else {
        ctx.fillStyle = 'rgba(214, 178, 128, 0.8)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawWorld(state) {
    const stageIndex = state.stage;
    const stage = STAGES[stageIndex];
    drawSky(stage, state.elapsed);
    drawFarLayer(state, stage);
    drawMidLayer(state, stageIndex);
    drawGround(state, stage, stageIndex);
    drawLeaves(state);

    // The Freedom Gate, once it is close enough to see.
    const gateX = TURKEY.x + (ESCAPE_METRES - state.distance) * 46;
    if (gateX < W + 220) drawGate(ctx, gateX, GY, state.elapsed);

    for (const c of state.corns) if (c.active) drawCorn(ctx, c.x, c.y, c.bob);
    for (const o of state.obstacles) if (o.active) drawObstacle(ctx, o.kind, o.x, GY, state.elapsed);

    // The farmer, and a warning bubble when he is nearly on the turkey.
    const farmerX = TURKEY.x - state.farmer.gap;
    drawFarmer(ctx, farmerX, GY, state.farmer.runPhase, { throwArm: state.farmer.throwArm });
    if (state.farmer.gap < 300 && !state.over) {
      const bob = Math.sin(state.elapsed * 8) * 4;
      ctx.fillStyle = PALETTE.wattle;
      ctx.beginPath();
      ctx.arc(farmerX + 16, GY - 218 + bob, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `bold 24px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('!', farmerX + 16, GY - 209 + bob);
    }

    drawTurkey(ctx, TURKEY.x, state.turkey.y, state.turkey.runPhase, {
      ducking: state.turkey.ducking,
      airborne: state.turkey.y < GY,
      invulnerable: state.turkey.invulnerable > 0,
      time: state.elapsed,
    });

    for (const k of state.knives) {
      if (k.active) drawKnife(ctx, k.x, k.y, Math.sin(k.spin) * 0.35);
    }
    drawParticles(state);

    // Danger vignette: the nearer the farmer, the redder the edges.
    if (state.farmer.gap < 330 && !state.over) {
      const a = (330 - state.farmer.gap) / 330 * 0.33 * (0.75 + Math.sin(state.elapsed * 6) * 0.25);
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.85);
      v.addColorStop(0, 'rgba(226, 59, 46, 0)');
      v.addColorStop(1, `rgba(226, 59, 46, ${a})`);
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 216, 60, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function heart(x, y, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.15, 1.15);
    ctx.fillStyle = filled ? PALETTE.heart : 'rgba(255, 243, 214, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-14, -4, -7, -14, 0, -6);
    ctx.bezierCurveTo(7, -14, 14, -4, 0, 8);
    ctx.fill();
    ctx.restore();
  }

  function drawHud(state, best) {
    panel(18, 16, 252, 86);
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'left';
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText('SCORE', 36, 42);
    ctx.fillText('DISTANCE', 36, 82);
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillStyle = PALETTE.banner;
    ctx.fillText(String(Math.floor(state.score)), 128, 44);
    ctx.fillText(`${Math.floor(state.distance)} m`, 128, 84);

    panel(W - 196, 16, 178, 54);
    for (let i = 0; i < 3; i += 1) heart(W - 158 + i * 52, 46, i < state.hearts);

    // The road to freedom: farm gate on the left, Freedom Gate on the right.
    const trackW = 380;
    const trackX = (W - trackW) / 2;
    panel(trackX - 14, 16, trackW + 28, 54);
    ctx.fillStyle = 'rgba(255, 243, 214, 0.3)';
    ctx.beginPath();
    ctx.roundRect(trackX, 40, trackW, 9, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.roundRect(trackX, 40, trackW * Math.min(1, state.distance / ESCAPE_METRES), 9, 5);
    ctx.fill();
    const tx = trackX + trackW * Math.min(1, state.distance / ESCAPE_METRES);
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.moveTo(tx, 28);
    ctx.lineTo(tx - 7, 16);
    ctx.lineTo(tx + 7, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM', trackX + trackW, 34);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText(STAGES[state.stage].name.toUpperCase(), W / 2, 92);

    // The farmer meter: how much breathing room is left.
    panel(18, H - 62, 300, 44);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', 34, H - 34);
    const room = Math.max(0, Math.min(1, (state.farmer.gap - FARMER.catchGap) / (FARMER.maxGap - FARMER.catchGap)));
    ctx.fillStyle = 'rgba(255, 243, 214, 0.3)';
    ctx.beginPath();
    ctx.roundRect(112, H - 48, 188, 12, 6);
    ctx.fill();
    ctx.fillStyle = room < 0.3 ? PALETTE.wattle : PALETTE.corn;
    ctx.beginPath();
    ctx.roundRect(112, H - 48, 188 * room, 12, 6);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('SPACE jump ×2 · ↓ duck · P pause · M mute', W - 20, H - 26);
    if (best > 0) {
      ctx.textAlign = 'left';
      ctx.fillText(`BEST ${Math.floor(best)}`, 340, H - 34);
    }
  }

  function drawBanner(state) {
    if (state.bannerTime <= 0) return;
    const a = Math.min(1, state.bannerTime / 0.6);
    ctx.globalAlpha = a;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 44px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.banner, W / 2 + 2, 182);
    ctx.fillStyle = PALETTE.banner;
    ctx.fillText(state.banner, W / 2, 179);
    ctx.globalAlpha = 1;
  }

  function bigTitle(lines, y0, size, colour) {
    ctx.textAlign = 'center';
    ctx.font = `bold ${size}px ${FONT}`;
    lines.forEach((line, i) => {
      ctx.fillStyle = 'rgba(58, 36, 16, 0.9)';
      ctx.fillText(line, W / 2 + 3, y0 + i * (size + 8) + 3);
      ctx.fillStyle = colour;
      ctx.fillText(line, W / 2, y0 + i * (size + 8));
    });
  }

  function drawTitle(state, best) {
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(58, 30, 6, 0.25)');
    shade.addColorStop(0.5, 'rgba(58, 30, 6, 0.05)');
    shade.addColorStop(1, 'rgba(58, 30, 6, 0.45)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
    bigTitle(['GOBBLE & RUN'], 168, 92, PALETTE.banner);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText('— The Great Turkey Escape —', W / 2, 226);
    panel(W / 2 - 330, 268, 660, 178);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `20px ${FONT}`;
    ctx.fillText('Thanksgiving is coming, and YOU are the main course.', W / 2, 310);
    ctx.fillText('Outrun the farmer, dodge his ovens and carving knives,', W / 2, 342);
    ctx.fillText(`and reach the Freedom Gate ${ESCAPE_METRES} m away.`, W / 2, 374);
    ctx.font = `bold 19px ${FONT}`;
    ctx.fillStyle = PALETTE.corn;
    ctx.fillText('SPACE / CLICK — jump (twice to flap)      ↓ — duck the knives', W / 2, 416);
    const pulse = 0.7 + Math.sin(state.elapsed * 4) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.banner;
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText('PRESS SPACE OR CLICK TO RUN!', W / 2, 512);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = PALETTE.cream;
      ctx.font = `18px ${FONT}`;
      ctx.fillText(`Best score: ${Math.floor(best)}`, W / 2, 556);
    }
  }

  function drawEnd(state, best, escaped) {
    ctx.fillStyle = escaped ? 'rgba(30, 60, 16, 0.45)' : 'rgba(70, 10, 4, 0.5)';
    ctx.fillRect(0, 0, W, H);
    bigTitle([escaped ? 'YOU ESCAPED!' : 'CAUGHT!'], 190, 84, escaped ? '#a8e063' : '#ff7a5c');
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `22px ${FONT}`;
    ctx.fillText(
      escaped
        ? 'Through the Freedom Gate and into the forest — no gravy, no glory, just freedom.'
        : 'The farmer finally got his hands on you. Dinner is served... almost.',
      W / 2, 248,
    );
    panel(W / 2 - 240, 286, 480, 128);
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(`SCORE  ${Math.floor(state.score)}`, W / 2, 330);
    ctx.fillText(`DISTANCE  ${Math.floor(state.distance)} m  /  ${ESCAPE_METRES} m`, W / 2, 366);
    ctx.fillStyle = PALETTE.corn;
    ctx.fillText(`BEST  ${Math.floor(Math.max(best, state.score))}`, W / 2, 402);
    const pulse = 0.7 + Math.sin(state.elapsed * 4) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.banner;
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', W / 2, 486);
    ctx.globalAlpha = 1;
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(30, 18, 6, 0.55)';
    ctx.fillRect(0, 0, W, H);
    bigTitle(['PAUSED'], 330, 64, PALETTE.cream);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `20px ${FONT}`;
    ctx.fillText('Press P or SPACE to keep running', W / 2, 386);
  }

  return {
    draw(state, screen, best) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#2a1608';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offX, offY);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.clip();
      if (state.shake > 0) {
        const s = state.shake * 14;
        ctx.translate((hash(Math.floor(state.elapsed * 60)) - 0.5) * s, (hash(Math.floor(state.elapsed * 60) + 5) - 0.5) * s);
      }
      drawWorld(state);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
        drawHud(state, best);
        drawBanner(state);
      }
      if (screen === SCREEN_TITLE) drawTitle(state, best);
      else if (screen === SCREEN_PAUSED) drawPaused();
      else if (screen === SCREEN_CAUGHT) drawEnd(state, best, false);
      else if (screen === SCREEN_ESCAPED) drawEnd(state, best, true);
      ctx.restore();
    },
  };
}
