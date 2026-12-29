// Pretend players, used to find out whether the rules reward good judgement. Each one looks only at what a person could
// see on the screen, and answers one question 60 times a second: is the key down?
import { ARM_Y, BELTS, PAW_FULL, PAW_HOME, beltX } from '../game/sushi-bar.js';
import { LEVELS } from '../game/5-levels-each-faster-with-a-new-danger.js';
import { OCTOPUS_PATIENCE } from '../game/danger-3-octopus-ties-the-arm.js';
import { SWORD_WARNS } from '../game/danger-2-swordfish-charges.js';
import { CHEF_WARNS } from '../game/danger-4-chef-chops-it-all.js';
import { newRun, stepRun } from '../game/a-60-second-run.js';
import { secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { createRandom } from '../game/random.js';
import { blowsIn } from '../game/danger-5-bomb-sticks-to-the-arm.js';
import { spotsIn } from '../game/danger-6-searchlight-hunts-the-arm.js';
import { wakesIn } from '../game/danger-7-mama-wakes-from-the-noise.js';
import { isSafe, isToy } from '../game/6-toys-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';

/** Every danger on the screen: where along the arm it strikes and in how many seconds. */
export function dangersInSight(run) {
  const list = []; const speed = LEVELS[run.level].belt; if (isSafe(run)) return list;
  for (const rider of run.riders) {
    if (rider.kind !== 'snapper' || rider.done) continue;
    list.push({ x: beltX(rider.belt), after: ((ARM_Y - rider.y) * run.belts[rider.belt].way - 30) / speed, id: rider.id });
  }
  if (run.sword && !run.sword.done) list.push({ x: beltX(run.sword.belt), after: Math.max(0, SWORD_WARNS - run.sword.warn) + Math.max(0, (ARM_Y - run.sword.nose) * run.sword.way) / 1900, id: 'sword' });
  if (run.chef && !run.chef.down) list.push({ x: PAW_HOME - 60, after: CHEF_WARNS - run.chef.warn, id: 'chef' });
  if (blowsIn(run) < Infinity) list.push({ x: run.arm.paw, after: blowsIn(run), id: 'bomb' });
  if (spotsIn(run) < Infinity) list.push({ x: run.arm.paw, after: spotsIn(run), id: 'light' });
  if (wakesIn(run) < Infinity) list.push({ x: PAW_HOME - 60, after: wakesIn(run), id: 'mama' });
  return list;
}

/** A toy that an arm which starts now would meet, or is about to meet: everybody goes for those. */
function toyInReach(run) {
  const speed = LEVELS[run.level].belt;
  return run.riders.some((rider) => { if (!isToy(rider.kind)) return false; const after = ((ARM_Y - rider.y) * run.belts[rider.belt].way) / speed; const reach = Math.max(0, run.arm.paw - beltX(rider.belt)) / 640 + (run.arm.phase === 'home' ? 0.1 : 0); return after > reach - 0.15 && after < reach + 0.3; });
}

/** Seconds until the arm, let go now, is clear of x. */
function clearIn(run, x) {
  const seconds = 0.2 + 0.026 * run.arm.load.length;
  return Math.max(0, (x - run.arm.paw) / ((PAW_HOME - PAW_FULL) / seconds));
}

/**
 * Lets go when the nearest teeth would leave less than `spare` seconds, give or take `shaky`; overlooks a danger now and
 * then; goes home anyway once it carries `enough` pieces. With `reacts` it does not judge the distance: it waits for gold
 * and lets go that many seconds, give or take `late`, after it lights up.
 */
export function watchful({ spare = 0.15, shaky = 0.05, blind = 0, enough = 99, wait = 0.5, reacts = 0, late = 0.035, seed = 1 } = {}) {
  const random = createRandom(seed); let margin = spare; let held = false; const missed = new Set(); const seen = new Set();
  let lit = 0; let slow = reacts; const wobble = () => spare + shaky * (random.next() + random.next() + random.next() - 1.5) * 1.6;
  return (run) => {
    const dangers = dangersInSight(run).filter((d) => {
      if (typeof d.id === 'number') { if (!seen.has(d.id)) { seen.add(d.id); if (random.next() < blind) missed.add(d.id); } }
      return !missed.has(d.id);
    });
    const { arm } = run;
    if (secondsLeft(run) < 0.12) return held;
    if (held && isSafe(run)) { if (arm.load.length >= Math.min(8, enough) || run.toys.left < 0.35 || arm.outFor > 1.8) held = false; return held; } // nothing to fear: fill the arm
    if (held) {
      let danger = Infinity;
      for (const d of dangers) { if (d.x < arm.paw - 60) continue; danger = Math.min(danger, d.after - clearIn(run, d.x)); }
      if (run.octopus && !run.octopus.leaving && arm.paw < run.octopus.x) danger = Math.min(danger, (1 - run.octopus.tied) * OCTOPUS_PATIENCE - clearIn(run, run.octopus.x));
      if (reacts && arm.load.length) { // eyes on the colour
        if (run.golden) { lit ||= run.moved; if (run.moved - lit >= slow) { held = false; lit = 0; slow = reacts + late * (random.next() + random.next() + random.next() - 1.5) * 2; } } else lit = 0;
        return held;
      }
      if (danger < margin || arm.load.length >= enough && !toyInReach(run)) { held = false; margin = wobble(); }
      return held;
    }
    if (arm.phase !== 'home' || run.mama?.stares > 0) return false; // nobody puts an arm out while she is looking
    // is there time to get as far as the third belt and back?
    let window = Infinity;
    for (const d of dangers) { const reachIt = (PAW_HOME - d.x) / 640 + 0.1; if (reachIt < d.after + 0.1) window = Math.min(window, d.after - 0.1); }
    if (window > wait || window > 0.25 && toyInReach(run)) held = true;
    return held;
  };
}
/** Plays as the first real people did: keeps half a second or more in hand, and lets go before it turns gold more often than not. */
export function careful(seed = 1) {
  return watchful({ spare: 0.55, shaky: 0.32, blind: 0.05, wait: 0.7, enough: 6, seed });
}
/** Hits the key without looking. */
export function masher(seed = 1) {
  const random = createRandom(seed); let until = 0; let held = false;
  return (run) => { if (run.clock >= until) { held = !held; until = run.clock + (held ? random.between(0.1, 1.1) : random.between(0.05, 0.4)); } return held; };
}
/** Never lets go. */
export const holdsForever = () => () => true;
/** Snatches one piece from the nearest belts and is gone. */
export function timid(seed = 1) {
  const look = watchful({ spare: 0.45, shaky: 0.05, wait: 0.9, enough: 1, seed });
  return look;
}

export function play(player, seed, step = 1 / 120, each, floors) {
  const run = newRun(seed, 0, floors); run.log = [];
  while (!run.over) { const held = player(run); stepRun(run, step, held); each?.(run); for (const event of run.events) if (event.type === 'bite' || event.type === 'eat' || event.type === 'toy') run.log.push({ ...event, at: run.clock }); run.events.length = 0; }
  return run;
}
export { BELTS };
