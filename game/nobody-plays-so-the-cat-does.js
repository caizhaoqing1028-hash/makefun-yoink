// Nobody at the key? Then the lights go down, and the house plays a floor by itself: bitten once, away by a hair the next
// time, and home with the whole row of gold. The key on the counter goes down and comes up with it, so that whoever looks
// on has learned the game before touching it. Every time the lift stops at another of the eight floors.
import { LIVES, newRun, stepRun } from './a-60-second-run.js';
import { FIRST_NIGHT, LEVEL_SECONDS, SECOND_NIGHT } from './5-levels-each-faster-with-a-new-danger.js';
import { pawIn } from './longer-arm-bigger-haul-bigger-risk.js';
import { strikesOn } from './a-close-call-doubles-the-haul.js';
import { goldLandsIn } from './a-row-of-gold-teeth-right-behind.js';
import { isSafe } from './6-power-ups-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';
import { BELT_LEFT, BELT_RIGHT, HIGH, PAW_FULL, PAW_HOME, WIDE } from './sushi-bar.js';
import { drawPlay, newView, ringTheBell, stepView } from './play-screen.js';
import { put } from './neon-ink.js';
import { say } from './labels.js';

const STEP = 1 / 120;
/** The floors in the order in which they are shown: what the hand is too greedy for there, and the seed of a night on which
 * all goes as it should. tests/show.test.mjs watches every one of them: other rules, other nights. */
export const SHOWS = [['bar', 'snapper', 110], ['market', 'swordfish', 171], ['bedroom', 'mama', 146], ['kitchen', 'bomb', 166], ['roof', 'searchlight', 85], ['tank', 'octopus', 298], ['engine', 'snapper', 34], ['vault', 'chef', 169]];
/** A show begins a little before its floor does, to see the lift arrive, and goes on until the gold is counted and the lift
 * has left again. */
const BEFORE = 0.4; const LASTS = 13.5;
const DIMS = 0.35;
/** How long the title waits for a player: longer the first time than between two shows. */
export const WAITS = [12, 8];

/** Would an arm that sets out now have time to get somewhere? Teeth that are past before it comes do not count. */
function wayIsFree(run) {
  const { row } = run; const lands = row && !row.caught ? goldLandsIn(run) : -1;
  if (lands > 0 && lands < 2.2) return pawIn(run.arm, lands - 0.12) > PAW_FULL + 30; // not too soon: at full stretch just as the row comes in
  const arm = { ...run.arm, phase: 'reach', paw: PAW_FULL };
  return strikesOn({ ...run, arm }).every(({ danger, x, soon }) => danger === 'searchlight' || soon > 0.65 || (danger === 'snapper' && soon < (PAW_HOME - x) / 640 - 0.05));
}

/** A hand that knows the place: out again and again, and home when it turns gold. Only the first time that `dares` comes for the
 * arm it holds on for too long. */
function newHand(dares) {
  let held = false; let gold = 0; let rest = 0; let greedy = true;
  return (run) => {
    const { arm, golden } = run;
    if (arm.phase === 'hurt') { if (held && run.by === dares) greedy = false; held = false; rest = 0.35; return false; }
    if (held) {
      gold = golden ? gold + STEP : 0;
      if (gold > 0.17 && !(greedy && golden.danger === dares)) held = false;
      else if (arm.load.length && !run.row && arm.outFor > (isSafe(run) ? 1.7 : 2.4)) held = false;
    } else if (arm.phase === 'home') {
      rest -= STEP; if (rest <= 0 && wayIsFree(run)) { held = true; gold = 0; rest = 0.24; }
    }
    return held;
  };
}

export function newShow(count, seed = SHOWS[count % SHOWS.length][2]) {
  const [floor, dares] = SHOWS[count % SHOWS.length]; const night = FIRST_NIGHT.includes(floor) ? FIRST_NIGHT : SECOND_NIGHT; const starts = night.indexOf(floor) * LEVEL_SECONDS;
  const show = { floor, starts, run: newRun(seed, 0, night), view: newView(), hand: newHand(''), held: false, spare: 0, since: 0 };
  while (show.run.clock < starts - BEFORE) { show.run.lives = LIVES; stepShow(show, 1 / 30); } // how the night went so far, nobody sees
  show.hand = newHand(dares); show.since = 0; return show;
}

/** Returns false when it is over. */
export function stepShow(show, dt, hear = () => {}) {
  const { run, view } = show; const rang = run.over; show.since += dt;
  if (!rang) show.spare += dt; else run.freeze = Math.max(0, run.freeze - dt);
  while (show.spare >= STEP && !run.over) { show.held = show.hand(run); stepRun(run, STEP, show.held); show.spare -= STEP; }
  if (run.over && !rang) { show.held = false; ringTheBell(view); }
  stepView(view, run, dt, hear); view.plates.length = 0;
  return show.since < LASTS;
}

/** The lights go down and come up again between the title and a show: 0 seconds from the change it is dark. */
export function dim(pen, seconds) { const share = seconds / DIMS; if (share < 1) { pen.fillStyle = `rgba(6,3,34,${Math.min(1, 1 - share)})`; pen.fillRect(0, 0, WIDE, HIGH); } }

export function drawShow(pen, show) {
  const { run, view, held, since } = show; drawPlay(pen, run, view);
  const down = held ? 9 : 0; const words = held ? 'HOLD' : run.arm.phase === 'yoink' ? 'LET GO' : 'SPACE';
  put(pen, 'key', 1042, 758 + down, 0, 1.06, held ? 0.9 : 1.04); say(pen, words, 1042, 737 + down, 40, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
  if (!view.banner && view.alarm < 0.02 && since % 1.2 < 0.85) say(pen, 'PRESS SPACE TO PLAY', (BELT_LEFT + BELT_RIGHT) / 2, 744, 48, '#ffd84a', { align: 0.5, weight: 0.25 });
  dim(pen, Math.min(since, LASTS - since));
}
