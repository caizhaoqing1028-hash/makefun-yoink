// The last moment before something shuts on the arm is golden: the spot turns from red to gold. Let go while it is gold
// and the arm slips out from between the teeth, and the whole haul counts twice. Dare it again on the very next haul and
// it counts three times, then four, then five. One haul brought home in safety, and it starts again at two.
import { ARM_Y, PAW_HOME, beltX } from './sushi-bar.js';
import { armCrosses, armIsOut, clearsIn } from './longer-arm-bigger-haul-bigger-risk.js';
import { SPEEDS } from './5-speeds-each-adds-a-danger.js';
import { JAWS, bitesIn } from './danger-1-snapper-bites.js';
import { stabsIn } from './danger-2-swordfish-charges.js';
import { tiesIn } from './danger-3-octopus-ties-the-arm.js';
import { AWAY_FROM_THE_CHEF, chopsIn } from './danger-4-chef-chops-it-all.js';

/** How near the teeth are when it turns gold. The belts get faster, so the moment gets shorter: 0.40 seconds at speed 1, which is
 * time enough to see it and let go, and 0.24 at speed 5, where it takes seeing it coming. */
const GOLDEN_GAP = 64;
export const MOST_TIMES = 5;
const SLOW_SECONDS = 0.22;
const HAIR = 0.02; // seconds: nobody is told that it is not too late when it nearly is
/** Out of a snapper's mouth an arm can still slip at the very end. From the others it cannot, so they give a little more time. */
const NO_SLIPPING = 0.08;
export const goldenSeconds = (run, slips = 1) => GOLDEN_GAP / SPEEDS[run.speed].belt + (slips ? 0 : NO_SLIPPING);

/** What the next close call would multiply the haul by. */
export const nextTimes = (run) => Math.min(MOST_TIMES, 2 + run.dares);

/** Everything that strikes the arm if it stays where it is: what, where, in how many seconds; `at` is where to look for it. */
export function strikesOn(run) {
  const { arm, sword, octopus, chef } = run; const list = []; if (!armIsOut(arm)) return list;
  for (const rider of run.riders) {
    const x = beltX(rider.belt); if (rider.kind !== 'snapper' || rider.done || !armCrosses(arm, x)) continue;
    list.push({ danger: 'snapper', rider, x, soon: bitesIn(run, rider), slips: JAWS / SPEEDS[run.speed].belt, at: [x, rider.y] });
  }
  if (sword && !sword.done && armCrosses(arm, beltX(sword.belt))) list.push({ danger: 'swordfish', x: beltX(sword.belt), soon: stabsIn(sword), slips: 0, at: [beltX(sword.belt), 160] });
  if (octopus && !octopus.leaving && armCrosses(arm, octopus.x)) list.push({ danger: 'octopus', x: octopus.x, soon: tiesIn(octopus), slips: 0, at: [octopus.x, ARM_Y + 60] });
  if (chef && !chef.down) list.push({ danger: 'chef', x: PAW_HOME - AWAY_FROM_THE_CHEF, soon: chopsIn(chef), slips: 0, at: [400, ARM_Y - 160] });
  return list;
}

/** If letting go this very moment would be a close call, what the arm would get away from; `left` goes from 1 to 0 while it lasts. */
export function goldenNow(run) {
  const { arm } = run; if (arm.phase !== 'reach' || !arm.load.length) return null;
  let from = null;
  for (const strike of strikesOn(run)) {
    const spare = strike.soon - clearsIn(arm, strike.x); const golden = goldenSeconds(run, strike.slips);
    if (spare <= HAIR - strike.slips) return null; // too late for this one
    if (spare <= golden && !(from?.soon < strike.soon)) from = { ...strike, left: Math.max(0, spare / golden) };
  }
  return from;
}

/** The key is let go. `run.golden` is what was on the screen when the finger moved. */
export function letGo(run) {
  const from = run.golden ?? goldenNow(run); if (!from) return;
  run.arm.close = nextTimes(run); run.arm.flees = from; run.dares += 1; run.closeCalls += 1;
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
