// One run at the sushi bar: 60 seconds on a real clock, three lives, one key.
import { createRandom } from './random.js';
import { GOLD_WORTH, haulWorth, newArm, stepArm, stickToArm } from './longer-arm-bigger-haul-bigger-risk.js';
import { FIRST_NIGHT, layTheTable, newBelts, runBelts, levelAt } from './5-levels-each-faster-with-a-new-danger.js';
import { goldRowCaught, stepGoldRow } from './a-row-of-gold-teeth-right-behind.js';
import { stepSnappers } from './danger-1-snapper.js';
import { stepSwordfish } from './danger-2-swordfish.js';
import { stepOctopus } from './danger-3-octopus.js';
import { stepChef } from './danger-4-chef.js';
import { stepBombs } from './danger-5-bomb.js';
import { lightLeaves, stepSearchlight } from './danger-6-searchlight.js';
import { mamaSleeps, stepMama } from './danger-7-mama.js';
import { bubbleBursts, goldenNow, homeAgain, lessonRate, letGo, nextTimes, shutOnAir } from './a-close-call-doubles-the-haul.js';
import { lifeHome, lifeLost } from './lose-a-life-steal-it-back.js';
import { isSafe, newToys, pullSushi, stepToys, toysHome } from './6-power-ups-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';
import { LAST_SECONDS, RUN_SECONDS, payRate, secondsLeft } from './last-10-seconds-pay-double.js';

export const LIVES = 3;
const BITE_FREEZE = 0.42;
const EAT_FREEZE = 0.05;
const SLOW_RATE = 0.28;
const HURT_SECONDS = 0.6;

/** `lessons`: how many golden moments still go slowly, for somebody who has never let go in one. `floors`: where the lift stops. */
export function newRun(seed, lessons = 0, floors = FIRST_NIGHT) {
  const random = createRandom(seed);
  const run = {
    seed, random, floors,
    clock: 0, // seconds on the wall
    moved: 0, // seconds the bar has moved: none in a freeze, few in slow motion
    freeze: 0, slow: 0, level: 0, over: '', by: '', stake: 0, lost: 0,
    score: 0, lives: LIVES, eaten: 0, bestHaul: 0, bestCount: 0, closeCalls: 0, hauls: 0,
    arm: newArm(), belts: newBelts(), riders: [], made: 0,
    nextWave: 0.6, lastWave: -1, waved: -9, sword: null, nextSword: 1.6, octopus: null, nextOctopus: 0.8, lastRail: -1, chef: null, nextChef: 1.0, nextBomb: 0.3, light: null, nextLight: 0.1, lights: 0, mama: null,
    row: null, rows: 0, calm: false, hush: false, lastCall: false, // the rows of gold
    owed: 0, lifeDue: 0, chances: 0, // lives that will ride by
    toys: newToys(random, lessons > 0), // which toy is on, and for how much longer
    golden: null, dares: 0, lessons, // what a close call would be with right now, and how many there have been in a row
    events: [],
  };
  layTheTable(run);
  return run;
}

/** How fast the bar moves: not at all in a freeze, a little in slow motion. */
export const paceOf = (run) => (run.freeze > 0 ? 0 : run.slow > 0 ? SLOW_RATE : lessonRate(run));

/** What letting go now would pay. */
export const atStake = (run) => haulWorth(run.arm.load) * payRate(run) * (run.arm.close || (run.golden || isSafe(run) ? nextTimes(run) : 1));

function eat(run) {
  const { arm } = run;
  const count = arm.load.length;
  if (count) {
    const paid = atStake(run);
    run.score += paid; run.eaten += count - lifeHome(run, LIVES) - toysHome(run); run.hauls += 1;
    if (paid > run.bestHaul) { run.bestHaul = paid; run.bestCount = count; }
    homeAgain(run);
    run.freeze = count >= 3 ? EAT_FREEZE : 0;
    run.events.push({ type: 'eat', count, paid, close: arm.close, gold: arm.load.some((piece) => piece.worth === GOLD_WORTH), pieces: arm.load.map(({ kind, food }) => ({ kind, food })) });
  } else run.events.push({ type: 'empty' });
  arm.load = []; arm.close = 0; arm.flees = null;
}

/** After a bite the others have had their fun: the bar is safe for as long as it takes to get over it. */
function everyoneBacksOff(run, danger) {
  for (const rider of run.riders) if (rider.kind === 'snapper' && !rider.done) { rider.done = true; rider.doneAt = run.moved; }
  if (run.sword && danger !== 'swordfish') run.sword = null;
  if (run.chef && danger !== 'chef') run.chef = null;
  if (run.octopus) run.octopus.leaving = true;
  if (danger !== 'mama') mamaSleeps(run);
  lightLeaves(run); run.nextLight = Math.max(run.nextLight, 1.4);
  run.nextWave = Math.max(run.nextWave, 0.8); run.nextSword = Math.max(run.nextSword, 2.2); run.nextChef = Math.max(run.nextChef, 1.6); run.nextOctopus = Math.max(run.nextOctopus, 1.6);
}

/** A danger has struck: the arm, or the air where the arm may just have been. Returns true if it hurt. */
function strike(run, danger, x, hit) {
  if (!hit) { run.events.push({ type: 'miss', danger, x }); shutOnAir(run, danger); return false; }
  if (run.toys.bubble) { bubbleBursts(run, danger, x); everyoneBacksOff(run, danger); return false; }
  const { arm } = run;
  run.lost = Math.max(run.stake, atStake(run)); // the most that letting go would have paid
  run.events.push({ type: 'bite', danger, x, lost: run.lost, dropped: arm.load.map((piece) => ({ ...piece })) });
  arm.load = []; arm.close = 0; arm.flees = null; run.dares = 0; arm.phase = 'hurt'; arm.hurt = HURT_SECONDS;
  run.lives -= 1; run.freeze = BITE_FREEZE; run.slow = 0; run.by = danger;
  everyoneBacksOff(run, danger); lifeLost(run);
  if (run.lives <= 0) { run.over = 'caught'; run.events.push({ type: 'over', how: 'caught', by: danger }); }
  return true;
}

export function stepRun(run, seconds, held) {
  if (run.over) return;
  run.stake = run.arm.load.length ? Math.max(run.stake, atStake(run)) : 0;
  const before = secondsLeft(run);
  run.clock = Math.min(RUN_SECONDS, run.clock + seconds);
  const left = secondsLeft(run);
  if (left <= LAST_SECONDS && before > LAST_SECONDS) run.events.push({ type: 'last-rush' });
  if (Math.ceil(left) !== Math.ceil(before) && left > 0 && left <= LAST_SECONDS) run.events.push({ type: 'tick', left: Math.ceil(left) });
  const dt = seconds * paceOf(run);
  if (run.freeze > 0) run.freeze -= seconds; else if (run.slow > 0) run.slow -= seconds;
  if (dt > 0) {
    run.moved += dt;
    const level = levelAt(run.clock);
    if (level !== run.level) { run.level = level; run.events.push({ type: 'level', level, floor: run.floors[level] }); }
    runBelts(run, dt);
    stepGoldRow(run, dt); stepToys(run, dt); pullSushi(run, dt);
    const home = stepArm(run, dt, held, letGo); const had = run.arm.load.length;
    stickToArm(run, goldRowCaught); const taken = run.arm.load.length - had;
    if (home) eat(run);
    if (!isSafe(run)) stepSnappers(run, dt, strike);
    if (!run.over && !isSafe(run)) stepSwordfish(run, dt, strike);
    if (!run.over) stepOctopus(run, dt, strike);
    if (!run.over && !isSafe(run)) stepChef(run, dt, strike);
    if (!run.over && !isSafe(run)) stepBombs(run, dt, strike);
    if (!run.over && (!isSafe(run) || run.light?.leaving)) stepSearchlight(run, dt, strike);
    if (!run.over && !isSafe(run)) stepMama(run, dt, strike, taken);
    run.golden = goldenNow(run);
  }
  if (!run.over && left <= 0) {
    if (run.arm.load.length) eat(run); // whatever is on the arm when the bell goes is yours
    run.over = 'time';
    run.events.push({ type: 'over', how: 'time' });
  }
}
