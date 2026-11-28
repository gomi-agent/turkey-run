// The screenshot scenes behind ?shot=title|farm|kitchen|escaped. Each one plays the
// real rules forward from a fresh world, steered by a simple autopilot (jump the
// obstacle that is about to arrive, flap rather than land on one, duck the knife
// that is about to arrive), so every frame is what a real run looks like and the
// same seed always gives the same frame.

import { ESCAPE_METRES, FIELD, STEP, TURKEY } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const NO_INPUT = { jump: false, duck: false };

/**
 * A recorded autopilot run (seed 7) that escapes: two bits a step (0 run,
 * 1 jump, 2 duck), four steps a byte, base64. It was played against these very
 * rules by a lookahead pilot, and replaying it drives any scene below exactly
 * as the run happened — the long scenes (kitchen, escaped) replay it because a
 * merely reactive pilot does not survive the kitchen.
 */
const RECORDED_RUN_B64 = [
  'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  'QAAAAQAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAABAEAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAABAAABAAAAAAAAAA',
  'AAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAQAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAEAAAAAAAAAAAAAABAAAAA',
  'AAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAEAA',
  'AQAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAEQAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAA',
  'AAAAAAAAAAAAAAAQAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAA',
  'AAAAAAAAABAAAAAAAAAABAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAEAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAA',
  'AAAQAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAA',
  'AAAAAAAABAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAAAAABAAAAAAAAAAAABAAAAAAAAA',
  'AAAAAAAQAAAEAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAQAEAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAQ',
  'AAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAEQAAAAAAAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAQAAAAAAAAAAAAAAA',
  'AEAAAQAAAAAAAAAAAAAAABAAAAAAAAAABAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAABAAAAAAAAAAAAAAAABAA',
  'AAAAAAAAAAAAABAAAAAAAAAAAAAAAEAAAAAAABAAAAAAAAAAAAAAAAAAQQAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAABAA',
  'AAAAAAAAAAAAAEAEAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAABAAA',
  'AAAAAAAAAAAAAAAAAAAEAAAAAAAAAAEAAAAAAAAAAAAAAEAAAQAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAA',
  'AAAQAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAEAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAEAAAAAAAAAAEAAAAAAAAAAAAA',
  'AEAAAAAEAAAAAAAAAAAAAAAAAAAAARAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAAAABAAA',
  'AAAAAgAAAAAAAQAAAAAAAEAAAAAAAAAAAAAAIIoSAAAAAQAAAAAAAAAAAAAAEAAAAAAAAAQAAAAAAAAAAAAAAAAAAQAAAAAAAAAA',
  'AAAAQAAAAAAAAAAAAAAAAAEAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAARAAAAAAAAAAAAAAAAEAAAAA',
  'AAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAAAABAAAAAAEAAAAAAAAAAAAAAgABAAAACAAAAAAAAAAAAAAAAAAAAAAAAEA',
  'AAAAAAAAAAAAAAAAABAEAAAAAAAAAAAAAAQAAAAAAAAAAAAAAEAAAAAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAA',
  'AAAEAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAQAAAAAAAAAAQAAAAAAAAAAAAAIgCAAAAAAAAAAAABAAA',
  'AAAAAAAAQAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAEAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAQAAAAA',
  'AAAAAAAAAAQAQAAAAAAAAAAAAAAAABAAAAAAAAAABAAAAAAAAAAAAAAAAAEEAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAEAAAAAAAA',
  'AAAAAAAABAAAAAAAAAAAAAAAAAAAEAAAAAAAAAABAAAAAAAAAAAAAAAAABAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAARAAAAAA',
  'AAAAAAAAAAAAAAAAAAAAABAAAAAAAAAABAAAAAAAAAAAAAAAABEAAAAAAACACAAAAAAAAAAAAAQAAAAAAAABAAAAAAAAAAAAAAAA',
  'BAAAAAAAAAAAAAAAAAAAAAAAAEAAASAAAAAAAAAAAAAAAAAEAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAA',
  'AAAAAAQAAAAAAAAAAAAAAAAAABAAAQAAAAAAAAAAAAAQAQAAAAAAAAAAAAAQAAAAAAAAAAABAAAAAAAAAAAAAAAQABAAAAAAAAAA',
  'AAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAgABAAAAAAAAAAAAAAAARAAAAAAAAAAAIIqiKIqqqqoCAAAAAQAAAAAAAEAA',
  'AAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAQAAAgAAA',
  'AAAAAAAAAAQAAAAAAAAAAAAAAAAEQAAAAAAAAAAAAAAABAAAAAAAAAAAKAIAAAAAAAAAEAAAAAAAAAAAAAAAAAAAQAAAABAAAAAA',
  'AAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAEAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAQAAAAAAAA',
  'AAAAAAAAAAAABAAAQAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAQAAAAQAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAQAAAA',
  'AAAAAAAAAAAAAAAAAAEAAAAAAAAAAIqiKKqqKgoAAAA=',
];

function recordedControls() {
  const binary = atob(RECORDED_RUN_B64.join(''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  let step = 0;
  return function next() {
    const v = (bytes[step >> 2] >> ((step % 4) * 2)) & 3;
    step += 1;
    return v === 1 ? { jump: true, duck: false } : v === 2 ? { jump: false, duck: true } : NO_INPUT;
  };
}

/** Replay the recorded run until `done(state)` or the recording runs out. */
function replay(world, done) {
  const next = recordedControls();
  for (let i = 0; i < 60 * 400; i += 1) {
    const events = world.step(STEP, next(), false);
    if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) break;
    if (done(world.state)) break;
  }
  return world.state;
}
// The turkey's collision box, as world.js builds it.
const BOX_FRONT = TURKEY.x + TURKEY.width - 14;
const BOX_BACK = TURKEY.x + 16;

/** The nearest obstacle that can still touch the turkey, and the nearest knife. */
function lookAhead(state) {
  let obstacle = null;
  let obstacleIn = Infinity;
  let knifeIn = Infinity;
  for (const o of state.obstacles) {
    if (!o.active) continue;
    if (o.x + o.width < BOX_BACK - 12) continue; // already behind the turkey
    const d = o.x - BOX_FRONT;
    if (d < obstacleIn) {
      obstacleIn = d;
      obstacle = o;
    }
  }
  for (const k of state.knives) {
    if (!k.active) continue;
    // Distance from the knife's tip to the turkey's front; a knife stays
    // dangerous until its tip has passed the whole box.
    const d = BOX_FRONT - (k.x + 26);
    if (d > -70 && d < knifeIn) knifeIn = d;
  }
  return { obstacle, obstacleIn, knifeIn };
}

/**
 * Seconds until the falling turkey lands on `obstacle` (Infinity when it lands
 * clear of it): predicts the moment its feet reach the obstacle's top and checks
 * whether the obstacle is under the turkey then.
 */
function landingTimeOn(state, obstacle, speed) {
  const targetY = FIELD.groundY - obstacle.height + 8;
  const dy = targetY - state.turkey.y;
  if (dy <= 0) {
    // Already at the obstacle's top height: it is a landing only if the
    // obstacle is beneath the turkey right now; otherwise the ground comes first.
    return obstacle.x < BOX_FRONT && obstacle.x + obstacle.width > BOX_BACK ? 0 : Infinity;
  }
  const g = 2500;
  const t = (-state.turkey.vy + Math.sqrt(state.turkey.vy ** 2 + 2 * g * dy)) / g;
  const ox = obstacle.x - speed * t;
  return ox < BOX_FRONT && ox + obstacle.width > BOX_BACK ? t : Infinity;
}

/** One step of autopilot: the controls a careful player would give this frame. */
export function autopilotControls(state, speed) {
  const { obstacle, obstacleIn, knifeIn } = lookAhead(state);
  const grounded = state.turkey.y >= FIELD.groundY;
  if (grounded) {
    // A knife already at the turkey's beak is ducked, no matter what. A knife
    // on its way changes the jump timing: jump early enough to be back on the
    // ground (and ducking) before it arrives, or not at all.
    if (knifeIn < 40) return { jump: false, duck: true };
    if (obstacle !== null && obstacleIn < speed * 0.3) return { jump: true, duck: false };
    if (obstacle !== null && knifeIn < 720 && obstacleIn < speed * 0.85) return { jump: true, duck: false };
    if (knifeIn < 200) return { jump: false, duck: true };
    if (state.turkey.ducking) return { jump: false, duck: knifeIn < 320 };
    return NO_INPUT;
  }
  // Airborne and falling into the knife's band as a knife arrives: duck to
  // drop fast, land, and be small before it gets here.
  if (state.turkey.vy > 0 && state.turkey.y > 470 && knifeIn < 260) {
    let landingSoon = false;
    for (const o of state.obstacles) {
      if (o.active && o.x + o.width >= BOX_BACK - 12 && landingTimeOn(state, o, speed) < 0.3) landingSoon = true;
    }
    if (!landingSoon) return { jump: false, duck: true };
  }
  // Airborne: the flap is saved for the last moment — when the fall would end
  // on any obstacle within a quarter second. Flapping earlier only carries the
  // turkey into the next obstacle, and flapping at a knife keeps the turkey in
  // the knife's band longer, so the flap is never spent on a knife.
  if (state.turkey.jumps < 2 && state.turkey.vy > 60) {
    for (const o of state.obstacles) {
      if (!o.active || o.x + o.width < BOX_BACK - 12) continue;
      if (landingTimeOn(state, o, speed) < 0.25) return { jump: true, duck: false };
    }
  }
  return NO_INPUT;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show on it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'farm') {
    // A few seconds into the recorded run: corn eaten, the farmer in frame.
    const state = replay(world, (s) => s.distance > 130);
    return { screen: SCREEN_PLAY, best: Math.floor(state.score) + 400 };
  }
  if (name === 'kitchen') {
    // Deep in the third stage of the recorded run, among the ovens, with a
    // knife in the air: replay until one is flying past the turkey.
    const state = replay(world, (s) => s.distance > 1180 && s.knives.some((k) => k.active && k.x < 900));
    if (state.over) return { screen: SCREEN_CAUGHT, best: Math.floor(state.score) };
    return { screen: SCREEN_PLAY, best: Math.floor(state.score) + 400 };
  }
  if (name === 'escaped') {
    const state = replay(world, (s) => s.distance >= ESCAPE_METRES);
    return { screen: state.escaped ? SCREEN_ESCAPED : SCREEN_PLAY, best: Math.floor(state.score) };
  }
  // Title: five seconds of the farmer chasing the turkey past the farm, harmlessly,
  // with the farmer pulled into frame behind the turkey.
  for (let i = 0; i < 5 / STEP; i += 1) world.step(STEP, NO_INPUT, true);
  world.state.farmer.gap = 300;
  return { screen: SCREEN_TITLE, best: 0 };
}
