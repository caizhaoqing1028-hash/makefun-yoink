// Before the doors open the whole night is played once under the loading bar, much too fast for anyone to see. Every
// picture, edge and light has then been painted already, and none of them can hold up a frame in the middle of a run.
import { newRun, stepRun } from './a-60-second-run.js';
import { FIRST_NIGHT, SECOND_NIGHT } from './5-levels-each-faster-new-dangers.js';
import { RUN_SECONDS } from './last-10-seconds-pay-double.js';
import { PICTURES, drawPlay, newView, stepView } from './play-screen.js';
import { putCutout, allPictures, put, putDanger } from './neon-ink.js';
import { drawGameOver } from './game-over-who-got-you-score-rank-again.js';
import { drawTitle } from './title-steals-from-mamas-mouth.js';
import { drawShow, newShow } from './nobody-plays-so-the-cat-does.js';

const nextFrame = () => new Promise((done) => { window.requestAnimationFrame(done); });

/** `loading(share)` covers up what was painted and shows how far along it is. */
export async function rehearse(pen, loading) {
  const onArm = new Set(Object.values(PICTURES));
  for (const name of allPictures()) (onArm.has(name) || /^(sushi|toy)-/.test(name) ? putCutout : put)(pen, name, 640, 400, 0, 0.5); // whatever can lie on the arm needs its dark rim
  putDanger(pen, 'swordfish-up', 640, 400, 0, 0.5); // where belts turn it comes from below, though not tonight
  for (const [night, floors] of [FIRST_NIGHT, SECOND_NIGHT].entries()) {
    const run = newRun(8, 0, floors); const view = newView();
    for (let second = 0; second < RUN_SECONDS; second += 1) {
      if (run.mama && second % 4 === 3) run.mama.wakes = run.mama.takes = 0.8; // she has to get up at least once, and be seen with her mouth open before that
      for (let step = 0; step < 120; step += 1) {
        run.lives = 2; stepRun(run, 1 / 120, step % 90 < 62);
        if (step % 4 === 3) stepView(view, run, 1 / 30);
        if (step % 60 === 59) drawPlay(pen, run, view);
      }
      if (second % 6 === 5) { loading((night + (second + 1) / RUN_SECONDS) / 2); await nextFrame(); }
    }
  }
  for (const by of ['snapper', 'swordfish', 'octopus', 'chef', 'bomb', 'searchlight', 'mama', '']) drawGameOver(pen, { score: 1234567890, best: 1234567890, record: !by, eaten: 5, bestHaul: 100, how: by ? 'caught' : 'time', by, level: 5, seconds: 60 }, 1, 1);
  const show = newShow(0); show.since = 1; drawShow(pen, show); for (const best of [0, 5000000]) drawTitle(pen, { time: 0, best, belts: show.run.belts });
  loading(1); await nextFrame();
}
