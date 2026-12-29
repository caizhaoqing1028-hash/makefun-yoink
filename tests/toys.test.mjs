// What the banners say about the toys is what they do: "nothing can bite", "let them bite", "food flies to you", "the
// teeth are fried", "faster than teeth", "all food is gold".
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIVES, atStake, newRun, stepRun } from '../game/a-60-second-run.js';
import { LEVELS, LEVEL_SECONDS, howOften } from '../game/5-levels-each-faster-with-a-new-danger.js';
import { FRIED_WORTH, TOYS, isSafe, isToy } from '../game/6-power-ups-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';
import { payRate } from '../game/last-10-seconds-pay-double.js';
import { ARM_Y, BELTS, PAW_FULL, beltX } from '../game/sushi-bar.js';
import { GOLD_WORTH } from '../game/longer-arm-bigger-haul-bigger-risk.js';
import { play, watchful } from './players.mjs';

const STEP = 1 / 120; const KINDS = Object.keys(TOYS);
/** An empty bar in the middle of a level, with nothing on its way. */
function quiet(level, floors) { const run = newRun(5, 0, floors); run.clock = level * LEVEL_SECONDS + 2; run.level = level; run.rows = 99; run.nextWave = run.nextSword = run.nextOctopus = run.nextChef = run.nextBomb = run.nextLight = 999; run.riders.length = 0; run.toys.home = run.toys.floors.slice(); for (const belt of run.belts) belt.want = 99999; for (const belt of howOften(run, 'turns')) run.belts[belt].way = -1; return run; }
const until = (run, held, stop, limit = 5) => { let t = 0; for (; t < limit && !stop(run); t += STEP) stepRun(run, STEP, held); return t; };
/** The toy is on the arm, and the arm goes home with it. */
function bringHome(run, kind) {
  until(run, true, (now) => now.arm.paw < beltX(1)); run.arm.load.push({ kind, belt: 1, worth: 0, look: 0, x: beltX(1), stuckAt: run.moved });
  until(run, false, (now) => now.arm.phase === 'home'); assert.equal(run.toys.home.length, 5); assert.ok(run.events.some((event) => event.type === 'toy' && event.kind === kind)); run.events.length = 0;
}
const snapper = (belt, far, run) => ({ kind: 'snapper', belt, y: ARM_Y - far * run.belts[belt].way, worth: 0, look: 0, id: 50 + belt, done: false });

test('every level above the first has a toy to steal, four different ones a night, one at a time, with teeth right behind it', () => {
  const met = {}; assert.equal(KINDS.length, 6); for (let seed = 1; seed <= 9; seed += 1) assert.deepEqual(newRun(seed, 2).toys.floors, ['ice', 'bubble', 'magnet', 'wasabi'], 'the first time');
  for (let seed = 1; seed <= 60; seed += 1) {
    const run = newRun(seed); const known = new Set(); assert.equal(new Set(run.toys.floors).size, 4);
    while (!run.over) {
      stepRun(run, STEP, false); const here = run.riders.filter((rider) => isToy(rider.kind));
      for (const rider of here) if (!known.has(rider.id)) { known.add(rider.id); met[rider.kind] = (met[rider.kind] ?? 0) + 1; assert.equal(rider.kind, run.toys.floors[run.level - 1]); assert.ok(rider.belt > 0); assert.ok(run.belts[rider.belt].queue[0] === 'snapper', 'teeth are next in line'); }
      assert.ok(here.filter((rider) => (ARM_Y - rider.y) * run.belts[rider.belt].way > 0).length <= 1, 'one at a time');
    }
  }
  for (const kind of KINDS) assert.ok(met[kind] >= 40, `${kind} came ${met[kind]} times in 60 nights`);
});

test('ice: nothing can bite until it has melted, nor for most of a second after that, and daring does not cool', () => {
  const run = quiet(1); bringHome(run, 'ice'); run.dares = 2; assert.ok(isSafe(run)); run.riders.push(snapper(2, 60, run), snapper(3, 260, run), snapper(0, 500, run), { kind: 'sushi', belt: 1, y: ARM_Y - 110, worth: 200, look: 0, id: 9 }); run.nextSword = 0.1;
  const safe = until(run, true, (now) => !isSafe(now), 9); assert.ok(Math.abs(safe - TOYS.ice.seconds) < 0.05, `${safe}`); assert.equal(run.lives, LIVES); assert.equal(run.arm.load.length, 1, 'still in the paw'); assert.equal(run.sword, null);
  run.riders.push(snapper(2, 90, run)); until(run, true, () => false, 0.4); assert.equal(run.lives, LIVES - 1, 'and then they bite again');
  const other = quiet(1); bringHome(other, 'ice'); other.dares = 2; other.riders.push({ kind: 'sushi', belt: 0, y: ARM_Y - 60, worth: 100, look: 0, id: 9 }); until(other, true, (now) => now.arm.load.length === 1); assert.equal(atStake(other), 100 * 4 * payRate(other)); const before = other.score; until(other, false, (now) => now.arm.phase === 'home'); assert.equal(other.score - before, 400 * payRate(other)); assert.equal(other.dares, 2);
});

test('bubble: whatever bites first bites the bubble; no life is lost, and the haul comes home as a close call', () => {
  const kinds = [['snapper', 'market', (run) => run.riders.push(snapper(1, 240, run))], ['swordfish', 'market', (run) => { run.sword = { belt: 1, way: 1, warn: 0, nose: 20, done: false }; }], ['octopus', 'tank', (run) => { run.nextOctopus = 0.1; }],
    ['bomb', 'kitchen', (run) => run.riders.push({ kind: 'bomb', belt: 1, y: ARM_Y - 70, worth: 800, look: 0, id: 8 })], ['searchlight', 'roof', (run) => { run.light = { age: 1, reach: 520, edge: 20, leaving: 0 }; }], ['mama', 'bedroom', (run) => { run.mama.wakes = run.mama.takes = 0.9; }]];
  for (const [danger, floor, put] of kinds) {
    const run = quiet(2, ['bar', 'engine', floor, 'market', 'vault'].map((name, level, all) => (all.indexOf(name) < level ? 'tank' : name))); bringHome(run, 'bubble'); assert.ok(run.toys.bubble); run.riders.push({ kind: 'sushi', belt: 0, y: ARM_Y - 70, worth: 100, look: 0, id: 9 }); put(run);
    until(run, true, (now) => !now.toys.bubble, 6); assert.equal(run.lives, LIVES, danger); const pop = run.events.find((event) => event.type === 'pop'); assert.equal(pop.danger, danger); assert.equal(pop.times, 2); const { score } = run; const count = run.arm.load.length; assert.ok(count >= 1, danger);
    until(run, true, (now) => now.arm.phase === 'home'); assert.equal(run.score - score, 100 * 2 * payRate(run), `${danger}: home by itself, twice`); assert.equal(run.dares, 1); until(run, true, () => false, 1); assert.equal(run.lives, LIVES, 'nothing else bites right after');
  }
});

test('magnet: on every belt under the arm sushi comes flying from both sides, and teeth do not', () => {
  const run = quiet(3); bringHome(run, 'magnet'); until(run, true, (now) => now.arm.paw <= PAW_FULL + 1);
  for (let belt = 0; belt < BELTS; belt += 1) run.riders.push({ kind: 'sushi', belt, y: ARM_Y + (belt % 2 ? 200 : -200) * run.belts[belt].way, worth: 100, look: 0, id: belt }); const teeth = snapper(2, 420, run); run.riders.push(teeth); const from = teeth.y;
  const took = until(run, true, (now) => now.arm.load.length === BELTS); assert.ok(took < 0.2, `${took}`); assert.ok(Math.abs(teeth.y - from - took * LEVELS[3].belt * run.belts[2].way) < 6);
  until(run, false, (now) => now.arm.phase === 'home'); run.riders.length = 0; run.riders.push({ kind: 'sushi', belt: 3, y: ARM_Y - 200, worth: 500, look: 0, id: 9 }); until(run, false, () => false, 0.1); assert.ok(Math.abs(run.riders[0].y - ARM_Y) > 150, 'only while the arm is out');
});

test('wasabi: the snappers are food, dearer than anything but gold, for as long as it burns', () => {
  const run = quiet(4); run.riders.push(snapper(2, 440, run)); bringHome(run, 'wasabi'); assert.equal(run.riders[0].kind, 'fried'); const { score } = run; assert.ok(FRIED_WORTH >= 500);
  until(run, true, (now) => now.arm.load.length === 1, 4); assert.equal(run.lives, LIVES); until(run, false, (now) => now.arm.phase === 'home'); assert.equal(run.score - score, FRIED_WORTH * 2 * payRate(run)); assert.equal(run.eaten, 1);
  until(run, false, (now) => !isSafe(now), 6); run.riders.push(snapper(1, 300, run)); until(run, true, (now) => now.lives < LIVES); assert.equal(run.lives, LIVES - 1, 'the next ones bite');
});

test('a toy brings its teeth along, not a crowd: never more than four snappers set out within a second', () => {
  for (let seed = 1; seed <= 120; seed += 1) {
    const run = newRun(seed); const born = []; let last = run.made;
    while (!run.over) { stepRun(run, STEP, false); run.events.length = 0; if (run.made === last) continue; for (const rider of run.riders) if (rider.id > last && rider.kind === 'snapper' && !run.row) born.push(run.clock); last = run.made; }
    for (const from of born) assert.ok(born.filter((at) => at >= from && at < from + 1).length <= 4, `seed ${seed} at ${from.toFixed(1)}`);
  }
});

test('a row of gold is never free: the ice has melted and the fire is out before it lands, and its teeth are teeth', () => {
  for (const [level, kind] of [[1, 'ice'], [4, 'wasabi']]) for (let seed = 1; seed <= 12; seed += 1) {
    const run = newRun(seed); run.log = []; let laid = false; let landed = 0; let was = null;
    while (!run.over && !landed) {
      if (run.level === level && run.row?.laid && !laid) { laid = true; run.toys.on = kind; run.toys.left = 9; } // the toy goes off just as the gold sets out
      stepRun(run, STEP, false); if (laid && run.row) was = run.row; if (laid && was && run.riders.some((rider) => rider.row && Math.abs(rider.y - ARM_Y) < 3)) landed = run.clock;
    }
    assert.ok(landed > 0); assert.equal(isSafe(run), false, `${kind} ${seed}`); assert.ok(run.riders.filter((rider) => rider.kind === 'snapper' && !rider.done).length >= (level === 1 ? 2 : 4), `${kind} ${seed}: teeth right behind`);
  }
});

test('rocket: out and home far faster, and what was let go in time still gets away when the fire goes out on the way', () => {
  const plain = quiet(2); const slow = until(plain, true, (now) => now.arm.paw <= PAW_FULL + 1); const slowHome = until(plain, false, (now) => now.arm.phase === 'home');
  const run = quiet(2); bringHome(run, 'rocket'); const fast = until(run, true, (now) => now.arm.paw <= PAW_FULL + 1); assert.ok(fast < slow * 0.7, `${fast} for ${slow}`);
  run.toys.left = 0.03; const home = until(run, false, (now) => now.arm.phase === 'home'); assert.equal(run.toys.on, ''); assert.ok(home < slowHome * 0.7, `${home} for ${slowHome}`);
  assert.ok(until(run, true, (now) => now.arm.paw <= PAW_FULL + 1) > slow * 0.95, 'and then it is over');
});

test('lucky cat: all the sushi on the belts is gold, and so is what comes while it waves', () => {
  const run = quiet(3); for (let belt = 0; belt < BELTS; belt += 1) run.riders.push({ kind: 'sushi', belt, y: ARM_Y - 500 * run.belts[belt].way, worth: 100, look: 0, id: belt }); bringHome(run, 'lucky');
  assert.ok(run.riders.every((rider) => rider.kind === 'gilded' && rider.worth === GOLD_WORTH)); const made = run.made; for (const belt of run.belts) belt.want = 200; until(run, false, (now) => now.made > made + 3, 4); assert.ok(run.riders.filter((rider) => rider.id > made).every((rider) => rider.worth === GOLD_WORTH));
  until(run, false, (now) => !now.toys.on, 6); const after = run.made; until(run, false, (now) => now.made > after, 4); assert.equal(run.riders.find((rider) => rider.id > after).kind, 'sushi', 'and then it is over');
});

test('teeth that close on a toy keep it, and it comes again', () => {
  let again = 0; for (let seed = 1; seed <= 30; seed += 1) { const run = newRun(seed); let came = 0; while (!run.over && run.clock < 24) { stepRun(run, STEP, false); came += run.events.filter((event) => event.type === 'toy-comes').length; run.events.length = 0; } if (came >= 2) again += 1; } assert.ok(again >= 25, `${again} of 30 nights`);
});

test('a night with toys is worth more than one without, and nobody is hurt by one', () => {
  let toys = 0; for (let seed = 1; seed <= 40; seed += 1) {
    const run = play(watchful({ spare: 0.2, shaky: 0.12, seed }), seed, STEP, (now) => { if (isSafe(now)) assert.equal(now.events.some((event) => event.type === 'bite'), false, `seed ${seed} at ${now.clock}`); }); toys += run.toys.home.length;
  } assert.ok(toys / 40 > 2, `${toys / 40} a night`);
});
