// Teeth that shut on the place where the arm was a moment ago: the whole haul counts twice, and time holds its breath.
// Dare it again on the very next haul and it counts three times, then four, then five.
export const CLOSE_SECONDS = 0.24;
export const MOST_TIMES = 5;
const SLOW_SECONDS = 0.22;

/** What the next close call would multiply the haul by. */
export const nextTimes = (run) => Math.min(MOST_TIMES, 2 + run.dares);

export function closeCall(run, danger, x, armLeftAt) {
  const { arm } = run;
  if (run.moved - armLeftAt > CLOSE_SECONDS) return;
  const inHand = arm.phase === 'yoink' && arm.load.length > 0;
  const justEaten = !inHand && run.lastHaul && run.moved - run.lastHaul.at < CLOSE_SECONDS && !run.lastHaul.close;
  if (!inHand && !justEaten || inHand && arm.close) return;
  const times = nextTimes(run);
  if (inHand) arm.close = times; else { const more = run.lastHaul.paid * (times - 1); run.lastHaul.close = times; run.score += more; run.lastHaul.paid += more; run.bestHaul = Math.max(run.bestHaul, run.lastHaul.paid); run.cools = 0; }
  run.dares += 1; run.closeCalls += 1;
  run.slow = SLOW_SECONDS;
  run.events.push({ type: 'close', danger, x, times, paid: inHand ? 0 : run.lastHaul.paid });
}

/** A haul came home. If nothing snaps after it either, the daring is over and starts again at two. */
export function playedSafe(run) { if (!run.arm.close) run.cools = run.moved + CLOSE_SECONDS; }
export function coolDown(run) { if (run.cools && run.moved >= run.cools) { run.cools = 0; if (run.dares) run.events.push({ type: 'cooled' }); run.dares = 0; } }
