// The last moment before something shuts on the arm is golden: the spot turns from red to gold. Let go while it is gold
// and the arm slips out from between the teeth, and the whole haul counts twice. Dare it again on the very next haul and
// it counts three times, then four, then five. One haul brought home in safety, and it starts again at two.
import { ARM_Y, PAW_HOME, beltX } from './sushi-bar.js';
import { armCrosses, armIsOut, clearsIn, yoink } from './longer-arm-bigger-haul-bigger-risk.js';
import { LEVELS } from './5-levels-each-faster-with-a-new-danger.js';
import { JAWS, bitesIn } from './danger-1-snapper-bites.js';
import { stabsIn } from './danger-2-swordfish-charges.js';
import { tiesIn } from './danger-3-octopus-ties-the-arm.js';
import { AWAY_FROM_THE_CHEF, chopsIn } from './danger-4-chef-chops-it-all.js';
import { blowsIn, bombAt } from './danger-5-bomb-sticks-to-the-arm.js';
import { spotsIn, spottedAt } from './danger-6-searchlight-hunts-the-arm.js';
import { OUT_OF_SIGHT, wakesIn } from './danger-7-mama-wakes-from-the-noise.js';
import { isSafe } from './6-toys-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';

/** The way the belts go while it is gold. They get faster, so the moment gets shorter: half a second on level 1, which is time
 * enough to see it and let go, and 0.30 on level 5, where it takes seeing it coming. On one level it is the same every time,
 * for every danger and on every belt, so that the finger can learn it. */
const GOLDEN_GAP = 80;
export const MOST_TIMES = 5;
const SLOW_SECONDS = 0.22;
const HAIR = 0.02; // seconds: nobody is told that it is not too late when it nearly is
const SEEN = 0.12; // a moment that would be over before anybody saw it does not turn gold: that arm reached into a closing mouth
/** Somebody new to the bar gets two lessons: the first golden moments go by in slow motion, until the trick has worked twice. */
export const LESSONS = 2;
const LESSON_RATES = [1, 0.5, 0.3];
export const lessonRate = (run) => (run.golden ? LESSON_RATES[run.lessons] : 1);

export const goldenSeconds = (run) => GOLDEN_GAP / LEVELS[run.level].belt;

/** What the next close call would multiply the haul by. */
export const nextTimes = (run) => Math.min(MOST_TIMES, 2 + run.dares);

/** Everything that strikes the arm if it stays where it is: what, where, in how many seconds; `at` is where to look for it. */
export function strikesOn(run) {
  const { arm, sword, octopus, chef } = run; const list = []; if (!armIsOut(arm) || isSafe(run)) return list;
  for (const rider of run.riders) {
    const x = beltX(rider.belt); if (rider.kind !== 'snapper' || rider.done || !armCrosses(arm, x)) continue;
    list.push({ danger: 'snapper', rider, x, soon: bitesIn(run, rider), slips: JAWS / LEVELS[run.level].belt, at: [x, rider.y] });
  }
  if (sword && !sword.done && armCrosses(arm, beltX(sword.belt))) list.push({ danger: 'swordfish', x: beltX(sword.belt), soon: stabsIn(sword), slips: 0, at: [beltX(sword.belt), 160] });
  if (octopus && !octopus.leaving && armCrosses(arm, octopus.x)) list.push({ danger: 'octopus', x: octopus.x, soon: tiesIn(octopus), slips: 0, at: [octopus.x, ARM_Y + 60] });
  if (chef && !chef.down) list.push({ danger: 'chef', x: PAW_HOME - AWAY_FROM_THE_CHEF, soon: chopsIn(chef), slips: 0, at: [400, ARM_Y - 160] });
  const fuse = blowsIn(run); if (fuse < Infinity) list.push({ danger: 'bomb', x: arm.paw - 99, soon: fuse, slips: 0, at: bombAt(run) }); // it comes along: once the arm is on its way home there is nothing to clear
  const spotted = spotsIn(run); if (spotted < Infinity) list.push({ danger: 'searchlight', x: arm.paw - 99, soon: spotted, slips: 0, at: spottedAt(run) }); // so is a paw that turns round
  const wakes = wakesIn(run); if (wakes < Infinity) list.push({ danger: 'mama', x: PAW_HOME - OUT_OF_SIGHT, soon: wakes, slips: 0, at: [440, ARM_Y - 160] });
  return list;
}

/** Of everything that is coming, what leaves the least time to let go: `left` is that time, counted in golden moments.
 * Above 1 it is too soon, from 1 down to 0 it is golden, below 0 it is too late. */
export function mostUrgent(run) {
  const { arm } = run; if (arm.phase !== 'reach' || !arm.load.length) return null;
  let from = null; const golden = goldenSeconds(run);
  for (const strike of strikesOn(run)) {
    const left = (strike.soon - HAIR - Math.max(0, clearsIn(arm, strike.x) - strike.slips)) / golden;
    if (!(from?.left <= left)) from = { ...strike, left };
  }
  return from;
}

/** If letting go this very moment would be a close call, what the arm would get away from. */
export function goldenNow(run) {
  const from = mostUrgent(run); if (!from || from.left > 1 || from.left <= 0) return null;
  return run.golden || from.left * goldenSeconds(run) >= SEEN ? from : null;
}

/** The key is let go. `run.golden` is what was on the screen when the finger moved. When a toy has made the bar safe there
 * is nothing to dare: every haul counts what a close call would have. */
export function letGo(run) {
  if (isSafe(run)) { run.arm.close = nextTimes(run); return; }
  const from = run.golden ?? goldenNow(run); if (!from) return;
  run.arm.close = nextTimes(run); run.arm.flees = from; run.dares += 1; run.closeCalls += 1; run.lessons = Math.max(0, run.lessons - 1);
}

/** It bit, and the bubble round the arm burst in its face: the closest call of all, and the arm flies home by itself. */
export function bubbleBursts(run, danger, x) {
  const { arm } = run; run.toys.bubble = false; arm.close = Math.max(arm.close, nextTimes(run)); arm.flees = null; yoink(arm);
  run.dares += 1; run.closeCalls += 1; run.slow = SLOW_SECONDS; run.events.push({ type: 'pop', danger, x, times: arm.close });
}

/** It shut on the place where the arm was, and time holds its breath. */
export function shutOnAir(run, danger) {
  const { flees, close } = run.arm; if (flees?.danger !== danger) return;
  run.arm.flees = null; run.slow = SLOW_SECONDS;
  run.events.push({ type: 'close', danger, x: flees.at[0], times: close });
}

/** The haul is home. If it was a safe one, the daring is over. */
export function homeAgain(run) {
  const { close, flees } = run.arm;
  if (flees) shutOnAir(run, flees.danger);
  if (!close) { if (run.dares) run.events.push({ type: 'cooled' }); run.dares = 0; }
}
