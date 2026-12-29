// Takes the three screenshots out of one real run. The run is played by a pretend player that sometimes overlooks a
// danger; the same seed always gives the same night, so the numbers on the pictures can be checked (pictures.test.mjs).
// In the page (game/index.html?still, served from the repository's root): (await import('/tests/camera.js')).take('play')
import { newRun, stepRun } from '../game/a-60-second-run.js';
import { watchful } from './players.mjs';

export const NIGHT = { seed: 1817, spare: 0.09, shaky: 0.16, blind: 0.14, shutter: 29.275 };
const STEP = 1 / 120;
export const thief = () => watchful({ spare: NIGHT.spare, shaky: NIGHT.shaky, blind: NIGHT.blind, seed: NIGHT.seed });

/** Plays the night up to the shutter, or to its end. */
export function playNight(run, player, until, each = () => {}) {
  while (!run.over && run.clock < until - 1e-6) { stepRun(run, STEP, player(run)); each(run); }
  return run;
}
export const newNight = () => newRun(NIGHT.seed);

export async function take(picture) {
  const { stepView } = await import('../game/play-screen.js'); const { game, draw, startRun, finish } = window.yoink;
  const look = (run) => { stepView(game.view, run, STEP); game.time += STEP; };
  if (picture === 'title') { game.screen = 'title'; game.since = 1; game.best = 0; game.time = 2.05; for (const belt of game.belts) belt.moved = 60 * game.time; }
  if (picture === 'play') { startRun(NIGHT.seed); game.taught = true; game.thief = thief(); game.time = 0; playNight(game.run, game.thief, NIGHT.shutter, look); game.since = NIGHT.shutter; }
  if (picture === 'over') { playNight(game.run, game.thief, 60, look); game.best = 0; game.night = 0; finish(); game.since = 3; game.time = 1.1; }
  draw();
  return picture;
}
