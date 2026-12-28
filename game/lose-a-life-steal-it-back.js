// Lose a life and it comes riding by a little later, on one of the far belts, with a snapper right behind it. It only
// counts once it is home.
const COMES_AFTER = 2.4; // seconds from the bite
export const SECOND_CHANCES = 2; // in one run
/** It never comes nearer than this belt: getting it back takes a long arm. */
export const LIFE_FROM = 2;

export function lifeLost(run) {
  if (run.chances >= SECOND_CHANCES) return;
  run.chances += 1; run.owed += 1; run.lifeDue = Math.max(run.lifeDue, run.moved + COMES_AFTER);
}

export const lifeIsDue = (run) => run.owed > 0 && run.moved >= run.lifeDue;

/** A snapper sets out on this belt: shall it chase a life? */
export function lifeSetsOut(run, belt) {
  if (!lifeIsDue(run) || belt < LIFE_FROM) return false;
  run.owed -= 1; run.lifeDue = run.moved + COMES_AFTER; return true;
}
/** It was next in line when the belt was cleared: it will be back. */
export function lifeWaits(run) { run.owed += 1; run.lifeDue = run.moved; }

export function lifeHome(run, most) {
  const found = run.arm.load.filter((piece) => piece.kind === 'life').length; if (!found) return 0;
  run.lives = Math.min(most, run.lives + found); run.events.push({ type: 'life', lives: run.lives });
  return found;
}
