// Lose a life and it comes riding by a little later, on one of the far belts, with a snapper right behind it. It only
// counts once it is home.
const COMES_AFTER = 2.6; // seconds from the bite
export const SECOND_CHANCES = 2; // in one run
/** It never comes nearer than this belt: getting it back takes a long arm. */
export const LIFE_FROM = 2;

export function lifeLost(run) {
  if (run.chances >= SECOND_CHANCES) return;
  run.chances += 1; run.lifeDue = run.moved + COMES_AFTER;
}

/** Asked once for each snapper that sets out: shall it chase a life? */
export function lifeSetsOut(run, belt) {
  if (!run.lifeDue || run.moved < run.lifeDue || belt < LIFE_FROM) return false;
  run.lifeDue = 0; return true;
}

export function lifeHome(run, most) {
  const found = run.arm.load.filter((piece) => piece.kind === 'life').length; if (!found) return 0;
  run.lives = Math.min(most, run.lives + found); run.events.push({ type: 'life', lives: run.lives });
  return found;
}
