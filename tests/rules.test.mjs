// node --test tests/ : the promises the game makes on its screens, checked against its rules
import test from 'node:test';
import assert from 'node:assert/strict';
import { LAST_SECONDS, RUN_SECONDS, payRate, secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { LIVES, atStake, newRun, stepRun } from '../game/a-60-second-run.js';
import { SPEEDS, SPEED_SECONDS, speedAt } from '../game/5-speeds-each-adds-a-danger.js';
import { GOLD_WORTH, armIsOut, beltWorth, haulWorth } from '../game/longer-arm-bigger-haul-bigger-risk.js';
import { ARM_Y, BELTS, BELT_RIGHT, PAW_FULL, PAW_HOME, beltX } from '../game/sushi-bar.js';
import { holdsForever, masher, play, timid, watchful } from './players.mjs';

const STEP = 1 / 120;
/** A run with an empty bar, for putting things on it by hand. */
function quiet(seed = 1) { const run = newRun(seed); run.nextWave = run.nextSword = run.nextOctopus = run.nextChef = 999; run.riders.length = 0; for (const belt of run.belts) belt.want = 99999; return run; }
/** Where a piece must be now to be under the paw when an arm that starts now gets to its belt. */
const meets = (belt) => ARM_Y - SPEEDS[0].belt * ((PAW_HOME - beltX(belt)) / 640 + 0.03);
const until = (run, held, stop, limit = 5) => { for (let t = 0; t < limit && !stop(run); t += STEP) stepRun(run, STEP, held); return run; };
const seen = (run, type) => run.events.filter((event) => event.type === type);

test('a run is 60 seconds, 5 speeds of 12, 3 lives', () => {
  assert.equal(RUN_SECONDS, 60); assert.equal(SPEEDS.length * SPEED_SECONDS, RUN_SECONDS); assert.equal(LIVES, 3);
  const run = quiet(); let steps = 0; while (!run.over) { stepRun(run, STEP, false); steps += 1; }
  assert.equal(run.over, 'time'); assert.ok(Math.abs(steps * STEP - 60) < 0.02);
  for (let index = 1; index < SPEEDS.length; index += 1) assert.ok(SPEEDS[index].belt > SPEEDS[index - 1].belt, 'every speed is faster');
  assert.equal(new Set(SPEEDS.map((speed) => speed.adds)).size, 5, 'every speed adds something of its own'); assert.equal(speedAt(59.9), 4);
});

test('the counter shows true prices: 100 to 500, gold 1000', () => {
  assert.deepEqual([0, 1, 2, 3].map(beltWorth), [100, 200, 300, 500]); assert.equal(GOLD_WORTH, 1000); assert.equal(BELTS, 4);
});

test('hold reaches, touching sticks, letting go brings the haul home: worth times count', () => {
  const run = quiet(); for (const belt of [0, 2, 3]) run.riders.push({ kind: 'sushi', belt, y: meets(belt), worth: beltWorth(belt), look: 0, id: belt });
  until(run, true, (r) => r.arm.load.length === 3); assert.equal(run.arm.load.length, 3); assert.equal(atStake(run), (100 + 300 + 500) * 3); assert.equal(run.score, 0, 'nothing is yours until you let go');
  until(run, false, (r) => !armIsOut(r.arm)); assert.equal(run.score, 2700); assert.equal(run.eaten, 3); assert.equal(haulWorth([]), 0);
});

test('teeth take the haul and a life', () => {
  const run = quiet(); run.riders.push({ kind: 'sushi', belt: 1, y: meets(1), worth: 200, look: 0, id: 1 }, { kind: 'snapper', belt: 3, y: ARM_Y - 150, worth: 0, look: 0, id: 2 });
  until(run, true, (r) => r.lives < 3); assert.equal(run.lives, 2); assert.equal(run.score, 0); assert.equal(run.arm.load.length, 0); assert.equal(seen(run, 'bite')[0].danger, 'snapper');
});

test('no belt is safe: snapper and swordfish can bite on every one, the dearest too', () => {
  for (let belt = 0; belt < BELTS; belt += 1) {
    const run = quiet(); run.riders.push({ kind: 'snapper', belt, y: ARM_Y - 330, worth: 0, look: 0, id: 2 }); until(run, true, (r) => r.lives < 3, 4); assert.equal(run.lives, 2, `snapper on belt ${belt + 1}`);
    const next = quiet(); until(next, true, (r) => r.arm.outFor > 1.3); next.sword = { belt, way: 1, warn: 0, nose: 20, done: false }; until(next, true, (r) => r.lives < 3, 4); assert.equal(next.lives, 2, `swordfish on belt ${belt + 1}`);
  }
});

test('a snapper only bites an arm that lies across its own belt', () => {
  const run = quiet(); run.riders.push({ kind: 'snapper', belt: 3, y: ARM_Y - 60, worth: 0, look: 0, id: 2 });
  for (let t = 0; t < 1.2; t += STEP) stepRun(run, STEP, run.arm.paw > beltX(2)); assert.equal(run.lives, 3);
});

test('a close call doubles the haul', () => {
  const run = quiet(); run.riders.push({ kind: 'sushi', belt: 2, y: meets(2), worth: 300, look: 0, id: 1 }, { kind: 'snapper', belt: 2, y: ARM_Y - 210, worth: 0, look: 0, id: 2 });
  const snapper = run.riders[1]; let held = true;
  for (let t = 0; t < 3 && !run.hauls; t += STEP) { if ((ARM_Y - 26 - snapper.y) / SPEEDS[0].belt < 0.17) held = false; stepRun(run, STEP, held); }
  for (let t = 0; t < 0.3; t += STEP) stepRun(run, STEP, false);
  assert.equal(run.lives, 3); assert.equal(run.closeCalls, 1); assert.equal(run.score, 600);
});

test('in the last 10 seconds everything pays double, and the bell pays what is on the arm', () => {
  assert.equal(LAST_SECONDS, 10); const run = quiet(); run.clock = 49.9; assert.equal(payRate(run), 1); run.clock = 50.1; assert.equal(payRate(run), 2);
  run.clock = 59.5; run.arm.phase = 'reach'; run.arm.paw = 400; run.arm.load.push({ kind: 'gold', belt: 1, x: 528, y: ARM_Y, worth: GOLD_WORTH, look: 0, stuckAt: 0 }); until(run, true, (r) => r.over); assert.equal(run.over, 'time'); assert.equal(run.score, 2000); assert.equal(secondsLeft(run), 0);
});

test('every danger gives warning, and an arm that stays home is never touched', () => {
  for (let seed = 1; seed < 60; seed += 1) { const run = play(() => false, seed); assert.equal(run.over, 'time'); assert.equal(run.lives, 3); }
});

test('timing beats mashing, and beats both fear and greed without looking', () => {
  const mid = (make, runs = 60) => { const scores = []; for (let seed = 1; seed <= runs; seed += 1) scores.push(play(make(seed * 7), seed * 13)); return scores.map((run) => run.score).sort((a, b) => a - b)[runs >> 1]; };
  const good = mid((seed) => watchful({ spare: 0.18, shaky: 0.1, blind: 0.02, seed })); const mash = mid(masher); const shy = mid(timid); const greedy = mid(holdsForever);
  assert.ok(good > mash * 6, `${good} against ${mash}`); assert.ok(good > shy * 6, `${good} against ${shy}`); assert.ok(good > greedy * 6);
  const long = []; for (let seed = 1; seed <= 60; seed += 1) long.push(play(masher(seed), seed).clock); const caught = long.sort((a, b) => a - b)[30]; assert.ok(caught > 12 && caught < 30, `mashing lasts ${caught}`);
});

test('the same night twice is the same night', () => { const once = play(watchful({ seed: 4 }), 9); const twice = play(watchful({ seed: 4 }), 9); assert.equal(once.score, twice.score); assert.deepEqual(once.log, twice.log); });

test('the paw rests off the belts, and at full stretch it is past the far one and still whole on the screen', () => {
  const pawHalf = 98; // the left half of cat-paw-left.webp as it is drawn
  assert.ok(PAW_HOME > BELT_RIGHT); assert.ok(PAW_FULL < beltX(BELTS - 1)); assert.ok(PAW_FULL - pawHalf >= 0);
});
