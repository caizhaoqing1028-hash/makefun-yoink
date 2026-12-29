// The one rule. HOLD: the arm grows across the belts and everything it touches sticks to it. LET GO: it snaps home with
// the lot. A longer arm reaches dearer sushi and catches more of it, and there is more of it for something to bite.
import './last-10-seconds-pay-double.js'; // read on here: when a long arm pays most,
import './a-close-call-doubles-the-haul.js'; // and what letting go at the last moment is worth
import { ARM_Y, BELTS, PAW_FULL, PAW_HOME, beltX } from './sushi-bar.js';

/** How fast the arm grows (units a second) and how it starts from rest. */
const REACH_SPEED = 690;
const REACH_START = 280;
const REACH_GAIN = 2800;

/** Letting go brings a bare arm home from the far belt in this many seconds; every piece it carries adds a little. What
 * sticks to it on the way home does not slow it down: an arm that was let go in time gets away. */
const YOINK_SECONDS = 0.2;
const YOINK_WEIGHT = 0.026;

/** Sushi counts as touched a little early, teeth a little late: every mistake goes the player's way. */
const STICK_REACH = 52;
const STICK_HIGH = 58;
const BITE_REACH = 12;

export const GOLD_WORTH = 1000;
const WORTH = [100, 200, 300, 500];
/** Sushi from the belt beside the cat is worth 100, from the far one 500. */
export const beltWorth = (belt) => WORTH[belt];

export function newArm() {
  return { paw: PAW_HOME, speed: 0, phase: 'home', load: [], swift: 1, pace: 0, close: 0, flees: null, hurt: 0, outFor: 0, lastOut: new Array(BELTS).fill(-9) };
}

export const armIsOut = (arm) => arm.phase === 'reach' || arm.phase === 'yoink';
/** Is a paw that far out over x? */
export const armReaches = (paw, x) => paw <= x + BITE_REACH;
/** Is there arm across the middle of this belt for teeth to close on? */
export const armCrosses = (arm, x) => armIsOut(arm) && armReaches(arm.paw, x);

/** Where the paw will be in so many seconds if the key is held down all that time. */
export function pawIn(arm, seconds) {
  const top = REACH_SPEED * arm.swift; const gain = REACH_GAIN * arm.swift; const from = arm.phase === 'reach' ? Math.min(top, arm.speed) : REACH_START; const rises = Math.min(seconds, (top - from) / gain);
  return Math.max(PAW_FULL, arm.paw - from * rises - (gain * rises * rises) / 2 - top * (seconds - rises));
}

const homeSpeed = (arm) => (arm.phase === 'yoink' ? arm.pace : (arm.swift * (PAW_HOME - PAW_FULL)) / (YOINK_SECONDS + YOINK_WEIGHT * arm.load.length));
/** Home it goes, all the way as fast as it was when it was let go. */
export function yoink(arm) { arm.pace = homeSpeed(arm); arm.phase = 'yoink'; }
/** Seconds until an arm that is let go of now is clear of x. */
export const clearsIn = (arm, x) => Math.max(0, (x + BITE_REACH - arm.paw) / homeSpeed(arm));

/** What the haul pays: the worth of every piece, times the number of pieces. */
export function haulWorth(load) {
  let sum = 0;
  for (const piece of load) sum += piece.worth;
  return sum * load.length;
}

/** Moves the arm. Returns true when it has just come home. */
export function stepArm(run, dt, held, letGo = () => {}) {
  const { arm } = run;
  if (arm.phase === 'hurt') {
    arm.hurt -= dt;
    arm.paw = Math.min(PAW_HOME, arm.paw + 1500 * dt);
    if (arm.hurt <= 0 && arm.paw >= PAW_HOME) arm.phase = 'home';
    return false;
  }
  if (arm.phase === 'home' && held) {
    arm.phase = 'reach'; arm.speed = REACH_START; arm.outFor = 0;
    run.events.push({ type: 'reach', swift: arm.swift > 1 });
  }
  if (arm.phase === 'reach') {
    arm.outFor += dt;
    if (!held) {
      letGo(run); yoink(arm);
      run.events.push({ type: 'let-go', count: arm.load.length, swift: arm.swift > 1 });
    } else {
      arm.speed = Math.min(REACH_SPEED * arm.swift, arm.speed + REACH_GAIN * arm.swift * dt);
      arm.paw = Math.max(PAW_FULL, arm.paw - arm.speed * dt);
    }
  }
  if (arm.phase === 'yoink') {
    arm.paw += homeSpeed(arm) * dt;
  }
  for (let belt = 0; belt < BELTS; belt += 1) if (armCrosses(arm, beltX(belt))) arm.lastOut[belt] = run.moved;
  if (arm.phase === 'yoink') {
    // the paw sweeps the pieces home in front of it, like beads on a string
    const beads = arm.load.slice().sort((a, b) => a.x - b.x);
    beads.forEach((piece, order) => { piece.x = Math.max(piece.x, arm.paw + 44 + order * 33); });
    if (arm.paw >= PAW_HOME) { arm.paw = PAW_HOME; arm.phase = 'home'; return true; }
  }
  return false;
}

/** Everything edible that the arm touches now sticks to it. */
export function stickToArm(run, rowCaught = () => {}) {
  const { arm } = run;
  if (!armIsOut(arm)) return;
  for (let index = run.riders.length - 1; index >= 0; index -= 1) {
    const piece = run.riders[index];
    if (piece.kind === 'snapper') continue;
    const x = beltX(piece.belt);
    if (arm.paw > x + STICK_REACH || Math.abs(piece.y - ARM_Y) > STICK_HIGH) continue;
    run.riders.splice(index, 1);
    const crowd = arm.load.filter((other) => other.belt === piece.belt).length;
    arm.load.push({ kind: piece.kind, food: piece.food, worth: piece.worth, belt: piece.belt, x: x + [0, 48, -48, 24, -24, 70, -70][crowd % 7], y: piece.y, stuckAt: run.moved });
    run.events.push({ type: 'stick', kind: piece.kind, belt: piece.belt, x, count: arm.load.length, worth: haulWorth(arm.load), row: Boolean(piece.row) });
    if (piece.row) rowCaught(run);
  }
}
