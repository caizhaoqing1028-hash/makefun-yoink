// Teeth that shut on the place where the arm was a moment ago: the whole haul counts twice, and time holds its breath.
export const CLOSE_SECONDS = 0.24;
const SLOW_SECONDS = 0.22;

export function closeCall(run, danger, x, armLeftAt) {
  const { arm } = run;
  if (run.moved - armLeftAt > CLOSE_SECONDS) return;
  const inHand = arm.phase === 'yoink' && arm.load.length > 0;
  const justEaten = !inHand && run.lastHaul && run.moved - run.lastHaul.at < CLOSE_SECONDS && !run.lastHaul.close;
  if (!inHand && !justEaten) return;
  if (inHand) { if (arm.close) return; arm.close = true; } else { run.lastHaul.close = true; run.score += run.lastHaul.paid; run.lastHaul.paid *= 2; run.bestHaul = Math.max(run.bestHaul, run.lastHaul.paid); }
  run.closeCalls += 1;
  run.slow = SLOW_SECONDS;
  run.events.push({ type: 'close', danger, x });
}
