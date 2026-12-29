// node --test tests/ : the promises the game makes on its screens, checked against its rules
import test from 'node:test';
import assert from 'node:assert/strict';
import { LAST_SECONDS, RUN_SECONDS, payRate, secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { LIVES, atStake, newRun, stepRun } from '../game/a-60-second-run.js';
import { FIRST_NIGHT, FLOORS, LEVELS, LEVEL_SECONDS, SECOND_NIGHT, levelAt } from '../game/5-levels-each-faster-with-a-new-danger.js';
import { CLEAR_SECONDS, GOLD_ROWS } from '../game/a-row-of-gold-teeth-right-behind.js';
import { LESSONS, MOST_TIMES, goldenSeconds, nextTimes } from '../game/a-close-call-doubles-the-haul.js';
import { LIFE_FROM, SECOND_CHANCES } from '../game/lose-a-life-steal-it-back.js';
import { GOLD_WORTH, armIsOut, beltWorth, haulWorth } from '../game/longer-arm-bigger-haul-bigger-risk.js';
import { ARM_Y, BELTS, BELT_RIGHT, PAW_FULL, PAW_HOME, beltX } from '../game/sushi-bar.js';
import { holdsForever, masher, play, timid, watchful } from './players.mjs';

const STEP = 1 / 120;
/** A run with an empty bar, for putting things on it by hand. */
function quiet(seed = 1) { const run = newRun(seed); run.nextWave = run.nextSword = run.nextOctopus = run.nextChef = run.nextBomb = run.nextLight = 999; run.riders.length = 0; for (const belt of run.belts) belt.want = 99999; return run; }
/** Where a piece must be now to be under the paw when an arm that starts now gets to its belt. */
const meets = (belt) => ARM_Y - LEVELS[0].belt * ((PAW_HOME - beltX(belt)) / 640 + 0.03);
const until = (run, held, stop, limit = 5) => { for (let t = 0; t < limit && !stop(run); t += STEP) stepRun(run, STEP, held); return run; };
const seen = (run, type) => run.events.filter((event) => event.type === type);

test('a run is 60 seconds, 5 levels of 12, 3 lives', () => {
  assert.equal(RUN_SECONDS, 60); assert.equal(LEVELS.length * LEVEL_SECONDS, RUN_SECONDS); assert.equal(LIVES, 3);
  const run = quiet(); let steps = 0; while (!run.over) { stepRun(run, STEP, false); steps += 1; }
  assert.equal(run.over, 'time'); assert.ok(Math.abs(steps * STEP - 60) < 0.02);
  for (let index = 1; index < LEVELS.length; index += 1) assert.ok(LEVELS[index].belt > LEVELS[index - 1].belt, 'every level is faster');
  const floors = Object.values(FLOORS); assert.equal(new Set(floors.map((floor) => floor.brings)).size, floors.length, 'every floor brings something of its own'); assert.equal(new Set(floors.map((floor) => floor.adds)).size, floors.length); assert.equal(levelAt(59.9), 4);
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
  const run = quiet(); run.riders.push({ kind: 'sushi', belt: 1, y: meets(1), worth: 200, look: 0, id: 1 }, { kind: 'snapper', belt: 3, y: ARM_Y - 220, worth: 0, look: 0, id: 2 });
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
  for (let t = 0; t < 3 && !run.hauls; t += STEP) { if ((ARM_Y - 26 - snapper.y) / LEVELS[0].belt < 0.17) held = false; stepRun(run, STEP, held); }
  for (let t = 0; t < 0.3; t += STEP) stepRun(run, STEP, false);
  assert.equal(run.lives, 3); assert.equal(run.closeCalls, 1); assert.equal(run.score, 600);
});

test('gold tells the truth: let go while it is gold and nothing bites, and the haul pays what the screen says', () => {
  let tried = 0; const by = {};
  for (let seed = 1; seed <= 40; seed += 1) {
    const floors = seed % 2 ? FIRST_NIGHT : SECOND_NIGHT; const golden = []; const keys = []; const run = newRun(seed, 0, floors); const player = watchful({ spare: seed % 3 ? 0.02 : 0.1, shaky: 0.12, seed }); // two who often wait too long, and one who gets as far as the chef
    while (!run.over) { const from = run.golden; if (from) golden.push([keys.length, atStake(run), from.danger]); const held = player(run); keys.push(held); stepRun(run, STEP, held); }
    const met = {}; for (const [step, promised, danger] of golden) {
      met[danger] = (met[danger] ?? -1) + 1; if (met[danger] % (danger === 'snapper' ? 40 : 9)) continue; const again = newRun(seed, 0, floors); for (let index = 0; index < step; index += 1) stepRun(again, STEP, keys[index]);
      if (secondsLeft(again) < 0.7) continue; again.events.length = 0; const { score, lives, level } = again; const times = nextTimes(again);
      let paid = 0; let close = 0; for (let t = 0; t < 1.2 && !paid; t += STEP) { stepRun(again, STEP, false); for (const event of again.events) { if (event.type === 'eat') paid = event.paid; if (event.type === 'close') close = event.times; assert.notEqual(event.type, 'bite', `seed ${seed} step ${step}: ${danger}`); } again.events.length = 0; }
      if (again.level !== level || payRate(again) !== payRate(run) && secondsLeft(again) <= LAST_SECONDS && secondsLeft(again) > LAST_SECONDS - 1.2) continue; // the prices changed on the way home
      assert.ok(paid >= promised, `seed ${seed} step ${step}: ${danger}: ${paid} for ${promised}`); assert.equal(close, times); assert.equal(again.score - score, paid); assert.ok(again.lives >= lives); tried += 1; by[danger] = (by[danger] ?? 0) + 1;
    }
  }
  assert.ok(tried > 400, `${tried}`); assert.deepEqual(Object.keys(by).sort(), ['bomb', 'chef', 'mama', 'octopus', 'searchlight', 'snapper', 'swordfish'], JSON.stringify(by));
});

test('the golden moment gets shorter with every level, from half a second to 0.30, and on one level it is always the same', () => {
  const run = quiet(); const long = LEVELS.map((_, level) => { run.level = level; return goldenSeconds(run); }); for (let index = 1; index < long.length; index += 1) assert.ok(long[index] < long[index - 1]);
  assert.equal(long[0], 0.5); assert.ok(long[4] > 0.29 && long[4] < 0.31, `${long}`);
  for (let belt = 0; belt < BELTS; belt += 1) { // a snapper on any belt: gold for half a second, and then it bites
    const night = quiet(); night.clock = 1; night.rows = 99; night.riders.push({ kind: 'sushi', belt: 0, y: meets(0), worth: 100, look: 0, id: 1 }, { kind: 'snapper', belt, y: ARM_Y - 330, worth: 0, look: 0, id: 2 });
    let gold = 0; let last = 1; until(night, true, (now) => { if (now.golden) { gold += STEP; assert.ok(now.golden.left <= last, 'it only closes'); last = now.golden.left; } return now.lives < LIVES; }); assert.ok(Math.abs(gold - 0.5) < 0.02, `belt ${belt}: ${gold}`); assert.ok(last < 0.05, `belt ${belt}: ${last} left`);
  }
});

/** One piece from the third belt with teeth right behind it, let go `spare` seconds before they shut. Returns the points. */
function dare(run, spare, behind = 210) {
  run.clock = 1; run.rows = 99; // still the first level, and no gold tonight
  const before = run.score; const hauls = run.hauls; const snapper = { kind: 'snapper', belt: 2, y: ARM_Y - behind, worth: 0, look: 0, id: 2 }; let held = true;
  run.riders.push({ kind: 'sushi', belt: 2, y: meets(2), worth: 300, look: 0, id: 1 }, snapper);
  for (let t = 0; t < 3 && run.hauls === hauls; t += STEP) { if ((ARM_Y - 26 - snapper.y) / LEVELS[0].belt < spare) held = false; stepRun(run, STEP, held); }
  for (let t = 0; t < 0.6; t += STEP) stepRun(run, STEP, false);
  return run.score - before;
}

test('letting go at the very last moment slips the arm out from between the teeth, and a moment later is too late', () => {
  for (const [spare, lives, paid] of [[0.07, 3, 600], [-0.05, 2, 0]]) { const run = quiet(); assert.equal(dare(run, spare), paid, `let go ${spare} seconds before`); assert.equal(run.lives, lives); }
});

test('close call after close call pays 2, 3, 4, 5 times and never more; one safe haul or one bite and it starts again at 2', () => {
  const run = quiet(); assert.equal(MOST_TIMES, 5);
  assert.deepEqual([1, 2, 3, 4, 5].map(() => dare(run, 0.17) / 300), [2, 3, 4, 5, 5]);
  assert.equal(dare(run, 0.75, 330), 300, 'this one was safe'); assert.equal(dare(run, 0.17), 600); assert.equal(dare(run, 0.17), 900);
  assert.equal(dare(run, -1), 0, 'this one was bitten'); assert.equal(run.lives, 2); assert.equal(dare(run, 0.17), 600);
});

test('for somebody new the first golden moments go by slowly: long enough for anybody, until it has worked twice', () => {
  const goldenFor = (lessons) => { // seconds on the wall from the first gold to the bite, when nobody lets go
    const run = quiet(); run.lessons = lessons; run.clock = 1; run.rows = 99; run.riders.push({ kind: 'sushi', belt: 2, y: meets(2), worth: 300, look: 0, id: 1 }, { kind: 'snapper', belt: 2, y: ARM_Y - 210, worth: 0, look: 0, id: 2 });
    let gold = 0; for (let t = 0; t < 4 && run.lives === LIVES; t += STEP) { if (run.golden) gold += STEP; stepRun(run, STEP, true); } assert.equal(run.lives, LIVES - 1); return gold; };
  const [never, once, twice] = [0, 1, 2].map(goldenFor); assert.ok(never < 0.55 && once > never * 1.9 && twice > never * 3.2, `${never} ${once} ${twice}`);
  const run = quiet(); run.lessons = LESSONS; for (const left of [1, 0, 0]) { assert.equal(dare(run, 0.17) > 0, true); assert.equal(run.lessons, left); }
});

test('a lost life rides by on a far belt with teeth behind it; home it counts, and there are two of them in a run', () => {
  const run = quiet(3); run.riders.push({ kind: 'snapper', belt: 1, y: ARM_Y - 90, worth: 0, look: 0, id: 9 }); until(run, true, (r) => r.lives < LIVES); assert.equal(run.lives, 2);
  const riding = () => run.riders.find((rider) => rider.kind === 'life'); const from = run.moved; let teeth = false; let held = false;
  for (let t = 0; t < 40 && run.lives < LIVES; t += STEP) {
    if (run.owed && run.moved > run.lifeDue) run.nextWave = Math.min(run.nextWave, 0.5); else if (!run.owed) run.nextWave = 999;
    const life = riding(); if (life) { assert.ok(life.belt >= LIFE_FROM); assert.ok(run.moved - from > 2.4, 'not at once'); teeth ||= run.riders.some((rider) => rider.kind === 'snapper' && rider.belt === life.belt && rider.y < life.y); }
    held = Boolean(life && life.y >= ARM_Y - LEVELS[run.level].belt * ((PAW_HOME - beltX(life.belt)) / 640 + 0.03)); stepRun(run, STEP, held);
  }
  assert.equal(run.lives, LIVES); assert.ok(teeth); assert.equal(seen(run, 'life').length, 1); assert.equal(run.eaten, 0, 'a life is not sushi');
  run.chances = SECOND_CHANCES; run.riders.push({ kind: 'snapper', belt: 1, y: ARM_Y - 90, worth: 0, look: 0, id: 9 }); until(run, true, (r) => r.lives < LIVES); assert.equal(run.owed, 0, 'no third one');
});

test('level 1 pays once, level 5 five times, and the last 10 seconds double that; the bell pays what is on the arm', () => {
  assert.equal(LAST_SECONDS, 10); const run = quiet();
  for (let level = 0; level < LEVELS.length; level += 1) { run.level = level; run.clock = Math.min(49, level * LEVEL_SECONDS + 1); assert.equal(payRate(run), level + 1); }
  run.clock = 50.1; assert.equal(payRate(run), 10);
  run.clock = 59.5; run.arm.phase = 'reach'; run.arm.paw = 400; run.arm.load.push({ kind: 'gold', belt: 1, x: 528, y: ARM_Y, worth: GOLD_WORTH, look: 0, stuckAt: 0 }); until(run, true, (r) => r.over); assert.equal(run.over, 'time'); assert.equal(run.score, GOLD_WORTH * 10); assert.equal(secondsLeft(run), 0);
});

test('every level ends on a row of gold: four pieces at the arm in one instant, teeth behind them, nothing else', () => {
  GOLD_ROWS.forEach((lands, index) => assert.equal(levelAt(lands), index));
  for (let seed = 1; seed <= 12; seed += 1) {
    const run = newRun(seed); const rows = [];
    while (!run.over) {
      stepRun(run, STEP, false); const row = run.riders.filter((rider) => rider.row);
      if (row.length === BELTS && Math.abs(row[0].y - ARM_Y) < 1.5 && rows.length <= run.rows) { rows.push(run.clock); for (const piece of row) assert.ok(Math.abs(piece.y - ARM_Y) < 1.6, 'all in one instant'); assert.ok(!run.sword && !run.chef, 'the others wait'); }
    }
    assert.equal(rows.length, GOLD_ROWS.length); rows.forEach((at, index) => assert.ok(Math.abs(at - GOLD_ROWS[index]) < 0.12, `row ${index + 1} landed at ${at}`));
  }
});

test('the row can be had by anyone at full stretch who lets go at once, and it bites whoever stays', () => {
  for (const [stay, lives] of [[0.05, 3], [3, 2]]) {
    const run = newRun(5); let landed = 0; let jackpot = false;
    while (run.rows < 1 && run.lives === 3) { const near = run.row?.laid && run.row.moved > 120; if (run.row?.caught) landed ||= run.clock; stepRun(run, STEP, Boolean(near && (!landed || run.clock - landed < stay))); jackpot ||= run.events.some((event) => event.type === 'jackpot'); }
    assert.ok(jackpot); assert.equal(run.lives, lives); if (lives === 3) assert.ok(run.score >= GOLD_WORTH * BELTS * BELTS, `four gold pieces, times four: ${run.score}`);
  }
});

test('belts say that they will turn, and for a second after that nothing comes back to bite', () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    const run = newRun(seed); let said = 0; let turned = 0;
    for (let t = 0; !run.over && (!turned || run.clock < turned + 1.1); t += STEP) {
      stepRun(run, STEP, run.clock > 35.5); // an arm that lies there all the time
      for (const event of run.events) { if (event.type === 'turn-soon') said ||= run.clock; if (event.type === 'turn') turned ||= run.clock; if (event.type === 'bite' && turned && event.danger === 'snapper') assert.ok(run.belts.every((line, belt) => line.way > 0 || beltX(belt) !== event.x), `seed ${seed}: bitten ${run.clock - turned} s after the turn`); } run.events.length = 0;
    }
    assert.ok(turned - said > 1.1, `${turned} ${said}`);
  }
});

test('no teeth pass so shortly before a row that an arm could not be at full stretch when it lands', () => {
  const full = quiet(); full.rows = 99; until(full, true, (r) => r.arm.paw <= beltX(BELTS - 1) + 40); const stretch = full.arm.outFor; assert.ok(stretch < CLEAR_SECONDS - 0.1, `${stretch} s to the far belt`);
  for (let seed = 1; seed <= 120; seed += 1) {
    const run = newRun(seed); let last = -9; let landed = 0;
    while (!run.over) {
      stepRun(run, STEP, false); const past = (rider) => (rider.y - ARM_Y) * run.belts[rider.belt].way;
      if (run.riders.some((rider) => rider.kind === 'snapper' && Math.abs(past(rider)) < 3)) { if (run.clock > landed + 2) last = run.clock; }
      const row = run.riders.filter((rider) => rider.row); if (row.length === BELTS && past(row[0]) >= 0 && run.clock > landed + 5) { landed = run.clock; assert.ok(landed - last > CLEAR_SECONDS - 0.06, `seed ${seed}: teeth at ${last}, gold at ${landed}`); }
    }
  }
});

test('after a bite nothing bites for a second and a half, however the key is held', () => {
  for (let seed = 1; seed <= 80; seed += 1) { const run = play(holdsForever(), seed); const bites = run.log.filter((event) => event.type === 'bite').map((event) => event.at); for (let index = 1; index < bites.length; index += 1) assert.ok(bites[index] - bites[index - 1] > 1.5, `seed ${seed}: ${bites}`); }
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
