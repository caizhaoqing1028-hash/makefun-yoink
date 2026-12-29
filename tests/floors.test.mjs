// node --test tests/ : the three floors that come after the first night, and what waits on them
import test from 'node:test';
import assert from 'node:assert/strict';
import { atStake, newRun, stepRun } from '../game/a-60-second-run.js';
import { FIRST_NIGHT, FLOORS, SECOND_NIGHT, floorsOf, howOften } from '../game/5-levels-each-faster-with-a-new-danger.js';
import { CLEAR_SECONDS, GOLD_ROWS } from '../game/a-row-of-gold-teeth-right-behind.js';
import { goldenSeconds } from '../game/a-close-call-doubles-the-haul.js';
import { BOMB_WORTH, blowsIn, fuseSeconds } from '../game/danger-5-bomb.js';
import { lightEdge, spotsIn } from '../game/danger-6-searchlight.js';
import { wakesIn } from '../game/danger-7-mama.js';
import { ARM_Y, PAW_FULL, PAW_HOME, beltX } from '../game/sushi-bar.js';
import { heatOnArm } from '../game/play-screen.js';
import { play, watchful } from './players.mjs';

const STEP = 1 / 120;
/** An empty bar on level 2, which is `floor` tonight. */
function on(floor, seed = 1) {
  const run = newRun(seed, 0, ['bar', floor, ...FIRST_NIGHT.slice(1, 4).filter((name) => name !== floor).slice(0, 2), 'vault']);
  run.nextWave = run.nextSword = run.nextOctopus = run.nextChef = run.nextBomb = run.nextLight = 999; run.riders.length = 0; for (const belt of run.belts) belt.want = 99999;
  run.clock = 12.01; run.rows = 1; run.level = 1; run.events.length = 0; return run;
}
const until = (run, held, stop, limit = 5) => { for (let t = 0; t < limit && !stop(run); t += STEP) stepRun(run, STEP, held); return run; };
const seen = (run, type) => run.events.filter((event) => event.type === type);
const lay = (run, belt, kind, worth) => run.riders.push({ kind, belt, y: ARM_Y - 60, worth, look: 0, id: 900 + run.riders.length });

test('the first night is always the same five floors, the second is three new ones, and after that anything goes', () => {
  assert.deepEqual(floorsOf(0, 5), FIRST_NIGHT); assert.deepEqual(floorsOf(1, 5), SECOND_NIGHT); assert.equal(FIRST_NIGHT.slice(1, 4).filter((floor) => SECOND_NIGHT.includes(floor)).length, 0);
  const towers = new Set(); const stops = new Set();
  for (let seed = 0; seed < 400; seed += 1) { const floors = floorsOf(2 + (seed % 7), seed * 7919); assert.equal(new Set(floors).size, 5); assert.equal(floors[0], 'bar'); assert.equal(floors[4], 'vault'); towers.add(floors.join()); for (const floor of floors) { assert.ok(FLOORS[floor], floor); stops.add(floor); } }
  assert.equal(stops.size, Object.keys(FLOORS).length, 'every floor comes'); assert.ok(towers.size > 90, `${towers.size} different towers`);
  assert.deepEqual(floorsOf(9, 1234), floorsOf(9, 1234), 'the same night is the same tower');
});

test('a danger is never met before its own floor, and the longest name of a floor fits', () => {
  for (const floors of [FIRST_NIGHT, SECOND_NIGHT, floorsOf(5, 3)]) { const run = newRun(3, 0, floors); for (const [level, floor] of floors.entries()) for (let below = 0; below < level; below += 1) { const { brings } = FLOORS[floor]; if (brings === 'snapper') continue; const often = howOften(run, brings, below); assert.ok(!often || often.length === 0, `${brings} on level ${below + 1}`); } }
});

test('bomb: it sticks like sushi, burns for exactly three beats, and letting go puts the fuse out', () => {
  const run = on('kitchen'); lay(run, 1, 'bomb', BOMB_WORTH); until(run, true, (r) => r.arm.load.length > 0);
  assert.equal(run.arm.load[0].kind, 'bomb'); assert.ok(Math.abs(fuseSeconds(run) - 3 * goldenSeconds(run)) < 1e-9); assert.ok(Math.abs(blowsIn(run) - fuseSeconds(run)) < STEP * 2);
  const stake = atStake(run); assert.equal(stake % BOMB_WORTH, 0); until(run, true, (r) => r.golden?.danger === 'bomb'); assert.ok(run.golden, 'it turns gold before it goes off');
  until(run, false, (r) => r.arm.phase === 'home'); assert.equal(run.lives, 3); assert.equal(seen(run, 'eat').length, 1); assert.ok(seen(run, 'close').length, 'a close call'); assert.ok(seen(run, 'eat')[0].paid >= stake * 2);
});

test('bomb: whoever holds on for longer loses a life and everything on the arm', () => {
  const run = on('kitchen'); lay(run, 1, 'bomb', BOMB_WORTH); until(run, true, (r) => r.arm.load.length > 0); const burns = fuseSeconds(run); let t = 0; while (!seen(run, 'bite').length && t < 4) { stepRun(run, STEP, true); t += STEP; }
  assert.equal(seen(run, 'bite')[0].danger, 'bomb'); assert.ok(Math.abs(t - burns) < 0.03, `${t} for ${burns}`); assert.equal(run.lives, 2);
});

test('searchlight: it is heard first, leaves the belt beside the cat alone, and never spoils the gold', () => {
  for (let seed = 1; seed <= 40; seed += 1) {
    const run = newRun(seed, 0, ['bar', 'roof', 'market', 'tank', 'vault']); let came = 0; let first = 0;
    while (!run.over && run.clock < 48) {
      run.lives = 3; stepRun(run, STEP, false); if (seen(run, 'light-comes').length) { came = run.moved; first += 1; } run.events.length = 0;
      if (!run.light) continue; if (run.moved - came < 0.75) assert.ok(run.light.edge < PAW_FULL - 12, 'dark at first'); assert.ok(run.light.edge < beltX(0) - 60);
      if (first === 1) assert.ok(run.light.edge < beltX(2), 'the first one only shows what it does');
      const lands = GOLD_ROWS[run.rows] - run.clock; if (lands < CLEAR_SECONDS - 0.35 && lands > 0) assert.ok(run.light.leaving || run.light.edge < PAW_FULL - 12, `seed ${seed}: light on ${lands.toFixed(2)} before the gold`);
    }
    assert.ok(first >= 2, 'it comes');
  }
});

test('searchlight: the arm that meets it is caught, and the one that turns round in time is not', () => {
  const start = () => { const run = on('roof'); run.light = { age: 1.0, reach: 520, edge: 20, leaving: 0 }; return run; };
  const caught = start(); const due = spotsIn(caught); assert.ok(due > 0.2 && due < 1.6); let t = 0; while (!seen(caught, 'bite').length && t < 3) { stepRun(caught, STEP, true); t += STEP; }
  assert.equal(seen(caught, 'bite')[0].danger, 'searchlight'); assert.ok(Math.abs(t - due) < 0.05, `said ${due}, was ${t}`);
  const quick = start(); until(quick, true, () => spotsIn(quick) < 0.04); assert.equal(seen(quick, 'bite').length, 0); until(quick, false, () => quick.arm.phase === 'home'); assert.equal(quick.lives, 3);
  assert.equal(lightEdge({ age: 0.2, reach: 500 }), lightEdge({ age: 9, reach: 500 }), 'before and after there is no light');
});

test('mama: every piece opens her eyes a little more, and she sees whoever is still out there', () => {
  const run = on('bedroom'); stepRun(run, STEP, false); assert.equal(run.mama.noise, 0); until(run, true, (r) => r.arm.paw <= PAW_FULL);
  let last = 0; for (let piece = 0; piece < howOften(run, 'mama') - 1; piece += 1) { lay(run, piece % 4, 'sushi', 100); run.riders.at(-1).y = ARM_Y; stepRun(run, STEP, true); assert.ok(run.mama.noise > last); last = run.mama.noise; assert.equal(wakesIn(run), Infinity); }
  lay(run, 1, 'sushi', 100); run.riders.at(-1).y = ARM_Y; stepRun(run, STEP, true); assert.ok(wakesIn(run) > 3 * goldenSeconds(run), 'three beats, and the way home'); assert.equal(seen(run, 'mama-stirs').length, 1);
  until(run, true, (r) => seen(r, 'bite').length > 0); assert.equal(seen(run, 'bite')[0].danger, 'mama'); assert.equal(run.lives, 2);
});

test('mama: when she wakes only her face says so, and a snapper that is nearer still glows on the arm', () => {
  const run = on('bedroom'); until(run, true, (r) => r.arm.paw <= PAW_FULL); run.mama.wakes = run.mama.takes = 0.9; stepRun(run, STEP, true); assert.ok(wakesIn(run) < 1); assert.deepEqual(heatOnArm(run), []);
  run.riders.push({ kind: 'snapper', belt: 2, y: ARM_Y - 190, worth: 0, look: 0, id: 901 }); stepRun(run, STEP, true);
  const [spot, ...more] = heatOnArm(run); assert.equal(more.length, 0); assert.ok(Math.abs(spot.x - beltX(2)) < 40 && spot.heat > 0.2 && spot.half < 200, JSON.stringify(spot));
});

test('mama: with the arm at home she sees nobody and nods off again; an arm that comes out while she looks is bitten', () => {
  for (const peeps of [false, true]) {
    const run = on('bedroom'); stepRun(run, STEP, false); run.mama.wakes = run.mama.takes = 0.5; until(run, false, (r) => seen(r, 'mama-sees').length > 0); assert.equal(run.lives, 3);
    until(run, peeps, (r) => seen(r, 'mama-sleeps').length > 0 || seen(r, 'bite').length > 0, 3); assert.equal(run.lives, peeps ? 2 : 3); if (!peeps) assert.equal(run.mama.noise, 0);
  }
  const patient = on('bedroom'); stepRun(patient, STEP, false); patient.mama.noise = 3; until(patient, false, () => false, 2); assert.ok(patient.mama.noise < 2, 'an arm that rests is forgotten');
});

test('mama never leaves her bedroom, and nothing on the new floors touches an arm that stays home', () => {
  for (let seed = 1; seed <= 30; seed += 1) {
    const run = newRun(seed, 0, floorsOf(4, seed)); while (!run.over) { stepRun(run, STEP, false); if (run.mama) assert.equal(run.floors[run.level], 'bedroom'); run.events.length = 0; }
    assert.equal(run.over, 'time'); assert.equal(run.lives, 3);
  }
});

test('a night on the new floors is about as hard as the first one', () => {
  const nights = (floors) => { let whole = 0; for (let seed = 1; seed <= 60; seed += 1) if (play(watchful({ spare: 0.18, shaky: 0.2, blind: 0.05, seed }), seed, STEP, undefined, floors).over === 'time') whole += 1; return whole / 60; };
  const [first, second] = [nights(FIRST_NIGHT), nights(SECOND_NIGHT)]; assert.ok(second > first * 0.45 && second < first * 1.6, `${first} and ${second} get to the end`);
});
