// Every level ends on a row of gold: one piece on every belt, all at the arm in the same instant, and teeth right behind
// them. Nothing else dares to move while it rides in. Be at full stretch when it lands, and gone before the teeth do.
import { ARM_Y, BELTS, TOP_EDGE } from './sushi-bar.js';
import { ROOM, LEVELS, breathed, put, sendAway } from './5-levels-each-faster-with-a-new-danger.js';

/** The second at which each row reaches the arm: near the end of its level, and the last one just before the bell. */
export const GOLD_ROWS = [10.4, 22.4, 34.4, 46.4, 58.6];
/** How many of the four pieces have a snapper after them. */
const TEETH = [1, 2, 3, 4, 4];
const BEHIND = 196;
/** The last teeth before a row are gone this long before it lands: time enough for an arm to get all the way out. */
export const CLEAR_SECONDS = 1.35;
/** For so long before the way is cleared, a wave that is due soon comes at once instead of not at all: no lull before the gold. */
const LAST_CALL = 0.85; const DUE_SOON = 1.6;
/** Everything in the row starts this far from the arm, whichever way its belt runs. */
const FAR = ARM_Y - TOP_EDGE;

/**
 * Opens the way for the row, lets it in, sends the teeth after it. `run.calm` holds back the teeth that would get in its
 * way, `run.hush` keeps everything else off the belts, and while there is a `run.row` no other danger starts.
 */
export function stepGoldRow(run, dt) {
  const { belt: pace } = LEVELS[run.level];
  if (!run.row) {
    const due = GOLD_ROWS[run.rows]; const clears = due - FAR / pace - CLEAR_SECONDS; const called = run.lastCall; run.calm = run.clock > clears; run.lastCall = !run.calm && run.clock > clears - LAST_CALL;
    if (run.lastCall && !called && run.nextWave < DUE_SOON && breathed(run)) run.nextWave = 0;
    if (due === undefined || run.clock < due - (FAR + ROOM) / pace) return;
    run.row = { moved: -ROOM, caught: 0, laid: false, bitten: false }; run.hush = true;
    for (const line of run.belts) sendAway(run, line);
  }
  const { row } = run; row.moved += pace * dt;
  if (!row.laid && row.moved >= 0) {
    row.laid = true;
    for (let belt = 0; belt < BELTS; belt += 1) { const piece = put(run, belt, 'gold'); piece.y = ARM_Y - FAR * run.belts[belt].way; piece.row = true; }
    run.events.push({ type: 'gold-row', lands: FAR / pace, teeth: TEETH[run.rows] });
  }
  if (!row.bitten && row.moved >= BEHIND) {
    row.bitten = true; const free = run.belts.map((_, belt) => belt);
    for (let count = TEETH[run.rows]; count > 0; count -= 1) { const belt = free.splice(Math.floor(run.random.next() * free.length), 1)[0]; put(run, belt, 'snapper').y = ARM_Y - FAR * run.belts[belt].way; }
  }
  if (run.hush && row.moved >= BEHIND + ROOM * 0.7) { run.hush = run.calm = false; run.nextWave = Math.max(run.nextWave, 0.9); }
  if (row.moved >= FAR + BEHIND) { run.row = null; run.rows += 1; for (const rider of run.riders) rider.row = false; } // what was missed is plain gold now
}

/** Seconds until the row that is on its way is under the arm. */
export const goldLandsIn = (run) => (FAR - run.row.moved) / LEVELS[run.level].belt;

const JACKPOT_FREEZE = 0.1;
/** One more piece of the row is on the arm. All four of them at once is a jackpot, and the bar stops to look. */
export function goldRowCaught(run) {
  run.row.caught += 1; if (run.row.caught < BELTS) return;
  run.freeze = JACKPOT_FREEZE; run.events.push({ type: 'jackpot' });
}
