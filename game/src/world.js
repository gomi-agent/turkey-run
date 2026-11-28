// The rules and state of the escape, with no drawing and no browser in it: the
// turkey's run and jumps, the farmer's chase, the obstacles and corn of the three
// stages, the thrown carving knives, collisions, score and the two endings.
// step() advances one fixed step and returns what happened as bit flags, so the
// caller can react (sounds, announcements) without the world knowing about them.

import {
  CORN, ESCAPE_METRES, FARMER, FIELD, HEARTS, OBSTACLES, PIXELS_PER_METRE,
  SCORE_PER_METRE, STAGES, TURKEY,
} from './config.js';

export const EVENT_STUMBLE = 1;
export const EVENT_CORN = 2;
export const EVENT_CAUGHT = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_KNIFE = 16;
export const EVENT_STAGE = 32;
export const EVENT_JUMP = 64;
export const EVENT_FLAP = 128;

export const KIND_FENCE = 'fence';
export const KIND_HAYBALE = 'haybale';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_OVEN = 'oven';
export const KIND_CRATE = 'crate';

const OBSTACLE_POOL = 26;
const CORN_POOL = 40;
const KNIFE_POOL = 6;
const PARTICLE_POOL = 90;

/** Which stage a distance belongs to (0, 1 or 2). */
export function stageIndexAt(metres) {
  for (let i = 0; i < STAGES.length; i += 1) if (metres < STAGES[i].until) return i;
  return STAGES.length - 1;
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const turkey = {
    x: TURKEY.x, y: FIELD.groundY, vy: 0, jumps: 0, ducking: false,
    runPhase: 0, invulnerable: 0, height: TURKEY.height,
  };
  const farmer = { gap: FARMER.startGap, runPhase: 0, knifeTimer: 5, throwArm: 0 };
  const obstacles = [];
  for (let i = 0; i < OBSTACLE_POOL; i += 1) obstacles.push({ active: false, kind: KIND_FENCE, x: 0, width: 0, height: 0 });
  const corns = [];
  for (let i = 0; i < CORN_POOL; i += 1) corns.push({ active: false, x: 0, y: 0, bob: 0 });
  const knives = [];
  for (let i = 0; i < KNIFE_POOL; i += 1) knives.push({ active: false, x: 0, y: 0, spin: 0 });
  const particles = [];
  for (let i = 0; i < PARTICLE_POOL; i += 1) particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, kind: 'dust', size: 3 });

  const state = {
    turkey, farmer, obstacles, corns, knives, particles,
    scroll: 0, distance: 0, score: 0, hearts: HEARTS, stage: 0,
    elapsed: 0, over: false, escaped: false, stumbleFreeFor: 0, shake: 0,
    banner: '', bannerTime: 0,
  };

  let spawnIn = 500; // px of scroll until the next obstacle
  let cornIn = 700; // px of scroll until the next corn trail
  let dustTimer = 0;

  function speed() {
    return TURKEY.runSpeedStart + TURKEY.runSpeedPerStage * state.stage;
  }

  function emit(kind, x, y, count, spread, up) {
    let made = 0;
    for (const p of particles) {
      if (p.active) continue;
      p.active = true;
      p.kind = kind;
      p.x = x; p.y = y;
      p.vx = (random() - 0.5) * spread;
      p.vy = -random() * up;
      p.maxLife = 0.45 + random() * 0.5;
      p.life = p.maxLife;
      p.size = 2.5 + random() * 4;
      made += 1;
      if (made >= count) break;
    }
  }

  function reset() {
    turkey.y = FIELD.groundY;
    turkey.vy = 0;
    turkey.jumps = 0;
    turkey.ducking = false;
    turkey.invulnerable = 0;
    farmer.gap = FARMER.startGap;
    farmer.knifeTimer = 5;
    farmer.throwArm = 0;
    for (const o of obstacles) o.active = false;
    for (const c of corns) c.active = false;
    for (const k of knives) k.active = false;
    for (const p of particles) p.active = false;
    state.scroll = 0;
    state.distance = 0;
    state.score = 0;
    state.hearts = HEARTS;
    state.stage = 0;
    state.elapsed = 0;
    state.over = false;
    state.escaped = false;
    state.stumbleFreeFor = 0;
    state.shake = 0;
    state.banner = STAGES[0].name;
    state.bannerTime = 2.4;
    spawnIn = 560;
    cornIn = 900;
  }

  function pickKind(stage) {
    const weights = stage.weights;
    let total = 0;
    for (const key of Object.keys(weights)) total += weights[key];
    let roll = random() * total;
    for (const key of Object.keys(weights)) {
      roll -= weights[key];
      if (roll <= 0) return key;
    }
    return KIND_FENCE;
  }

  function spawnObstacle(stage) {
    for (const o of obstacles) {
      if (o.active) continue;
      o.kind = pickKind(stage);
      const spec = OBSTACLES[o.kind];
      o.width = spec.width;
      o.height = spec.height;
      o.x = FIELD.width + 80;
      o.active = true;
      return;
    }
  }

  function spawnCornTrail() {
    // A little arc of corn: sometimes along the ground, sometimes on a jump's path.
    const count = 3 + Math.floor(random() * 3);
    const arc = random() < 0.5;
    const baseX = FIELD.width + 90;
    for (let i = 0; i < count; i += 1) {
      for (const c of corns) {
        if (c.active) continue;
        c.active = true;
        c.x = baseX + i * 52;
        const lift = arc ? Math.sin((i / (count - 1)) * Math.PI) * 120 : 0;
        c.y = FIELD.groundY - 44 - lift;
        c.bob = random() * Math.PI * 2;
        break;
      }
    }
  }

  function turkeyBox() {
    const h = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    return { x: turkey.x + 16, y: turkey.y - h, width: TURKEY.width - 30, height: h };
  }

  function stumble(events) {
    state.hearts -= 1;
    farmer.gap = Math.max(FARMER.catchGap - 30, farmer.gap - FARMER.stumblePenalty);
    turkey.invulnerable = 1.4;
    state.stumbleFreeFor = 0;
    state.shake = 0.35;
    emit('feather', turkey.x + 40, turkey.y - 50, 10, 260, 260);
    events |= EVENT_STUMBLE;
    if (state.hearts <= 0) {
      state.over = true;
      events |= EVENT_CAUGHT;
    }
    return events;
  }

  /**
   * One fixed step. `controls` is { jump: a fresh press this step, duck: held }.
   * With `harmless` set (the title screen's backdrop) the run scrolls and the
   * farmer jogs, but nothing spawns, nothing collides and nothing scores.
   */
  function step(dt, controls, harmless) {
    let events = 0;
    state.elapsed += dt;
    const stage = STAGES[state.stage];
    const dx = speed() * dt;
    state.scroll += dx;
    state.distance = state.scroll / PIXELS_PER_METRE;
    if (!harmless) state.score += SCORE_PER_METRE * (dx / PIXELS_PER_METRE);

    // Stage changes: announce, and let the world get meaner.
    const newStage = stageIndexAt(state.distance);
    if (newStage !== state.stage) {
      state.stage = newStage;
      state.banner = STAGES[newStage].name;
      state.bannerTime = 2.4;
      events |= EVENT_STAGE;
    }
    if (state.bannerTime > 0) state.bannerTime -= dt;
    if (state.shake > 0) state.shake -= dt;

    // The turkey: duck, jump, flap, fall.
    turkey.ducking = controls.duck && turkey.y >= FIELD.groundY;
    if (controls.jump) {
      if (turkey.y >= FIELD.groundY) {
        turkey.vy = TURKEY.jumpVelocity;
        turkey.jumps = 1;
        events |= EVENT_JUMP;
        emit('dust', turkey.x + 30, FIELD.groundY, 4, 120, 60);
      } else if (turkey.jumps < 2) {
        turkey.vy = TURKEY.flapVelocity;
        turkey.jumps = 2;
        events |= EVENT_FLAP;
        emit('feather', turkey.x + 30, turkey.y - 20, 4, 160, 80);
      }
    }
    if (turkey.y < FIELD.groundY || turkey.vy < 0) {
      turkey.vy += TURKEY.gravity * dt * (controls.duck ? 1.9 : 1);
      turkey.y += turkey.vy * dt;
      if (turkey.y >= FIELD.groundY) {
        turkey.y = FIELD.groundY;
        turkey.vy = 0;
        turkey.jumps = 0;
        emit('dust', turkey.x + 30, FIELD.groundY, 3, 100, 40);
      }
    }
    turkey.height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    turkey.runPhase += dx * 0.055;
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;

    // The farmer: tireless drift, relief for clean running, and knife throws.
    farmer.runPhase += dx * 0.05;
    if (farmer.throwArm > 0) farmer.throwArm -= dt;
    if (!harmless) {
      state.stumbleFreeFor += dt;
      farmer.gap -= FARMER.driftPerSecond * dt;
      if (state.stumbleFreeFor > 2) farmer.gap += FARMER.cleanRunRelief * dt;
      farmer.gap = Math.min(FARMER.maxGap, farmer.gap);
      if (farmer.gap <= FARMER.catchGap) {
        state.over = true;
        events |= EVENT_CAUGHT;
      }
      const knifeEvery = STAGES[state.stage].knifeEvery;
      if (knifeEvery > 0) {
        farmer.knifeTimer -= dt;
        if (farmer.knifeTimer <= 0 && farmer.gap > 190 && farmer.gap < 720) {
          for (const k of knives) {
            if (k.active) continue;
            k.active = true;
            k.x = turkey.x - farmer.gap + 56;
            k.y = FIELD.groundY - TURKEY.height + 16;
            k.spin = 0;
            break;
          }
          farmer.throwArm = 0.45;
          farmer.knifeTimer = knifeEvery * (0.75 + random() * 0.6);
          events |= EVENT_KNIFE;
        }
      }
    }

    // Spawning, paced by scroll so the gaps stay fair at any speed.
    if (!harmless) {
      spawnIn -= dx;
      if (spawnIn <= 0) {
        spawnObstacle(stage);
        spawnIn = speed() * (1.0 + random() * 0.7);
      }
      cornIn -= dx;
      if (cornIn <= 0) {
        spawnCornTrail();
        cornIn = speed() * (1.5 + random() * 1.6);
      }
    }

    // Obstacles scroll, collide, and pay a little relief when cleared.
    const box = turkeyBox();
    for (const o of obstacles) {
      if (!o.active) continue;
      o.x -= dx;
      if (o.x + o.width < -40) {
        o.active = false;
        continue;
      }
      if (harmless || state.over) continue;
      const ob = { x: o.x + 6, y: FIELD.groundY - o.height + 8, width: o.width - 12, height: o.height - 8 };
      if (turkey.invulnerable <= 0 && overlaps(box, ob)) {
        o.active = false;
        events = stumble(events);
      }
    }

    // Corn: eaten on the run, and every cob is breathing room.
    for (const c of corns) {
      if (!c.active) continue;
      c.x -= dx;
      c.bob += dt * 5;
      if (c.x < -40) {
        c.active = false;
        continue;
      }
      if (harmless || state.over) continue;
      const cb = { x: c.x - CORN.size / 2, y: c.y - CORN.size / 2, width: CORN.size, height: CORN.size };
      if (overlaps(box, cb)) {
        c.active = false;
        state.score += CORN.points;
        farmer.gap = Math.min(FARMER.maxGap, farmer.gap + CORN.gapBonus);
        emit('spark', c.x, c.y, 5, 140, 120);
        events |= EVENT_CORN;
      }
    }

    // Knives fly at head height: duck, or be carved.
    for (const k of knives) {
      if (!k.active) continue;
      k.x += (FARMER.knifeSpeed - speed() * 0.35) * dt;
      k.spin += dt * 9;
      if (k.x > FIELD.width + 60) {
        k.active = false;
        continue;
      }
      if (harmless || state.over) continue;
      const kb = { x: k.x - 26, y: k.y - 9, width: 52, height: 18 };
      if (turkey.invulnerable <= 0 && !turkey.ducking && overlaps(box, kb)) {
        k.active = false;
        events = stumble(events);
      }
    }

    // Running dust at the turkey's heels.
    dustTimer -= dt;
    if (dustTimer <= 0 && turkey.y >= FIELD.groundY) {
      emit('dust', turkey.x + 12, FIELD.groundY - 2, 1, 40, 30);
      dustTimer = 0.09;
    }
    for (const p of particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt - dx * 0.6;
      p.y += p.vy * dt;
      p.vy += (p.kind === 'feather' ? 300 : 60) * dt;
    }

    // The Freedom Gate: reaching it ends the run, happily.
    if (!harmless && !state.over && state.distance >= ESCAPE_METRES) {
      state.over = true;
      state.escaped = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step, speed: () => speed() };
}
