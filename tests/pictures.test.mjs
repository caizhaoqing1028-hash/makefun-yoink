// Every number that can be read on the screenshots, played again from the start of that night.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NIGHT, newNight, playNight, thief } from './camera.js';
import { atStake } from '../game/a-60-second-run.js';
import { LEVELS, floorsOf } from '../game/5-levels-each-faster-with-a-new-danger.js';
import { commas } from '../game/labels.js';
import { beltWorth } from '../game/longer-arm-bigger-haul-bigger-risk.js';
import { payRate, secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { RANKS, rankOf } from '../game/ranks.js';

test('the gameplay picture tells the truth', () => {
  const run = newNight(); playNight(run, thief(), NIGHT.shutter);
  assert.equal(commas(run.score), '496,200'); assert.equal(Math.ceil(secondsLeft(run)), 32);
  assert.equal(`LEVEL ${run.level + 1} OF ${LEVELS.length}`, 'LEVEL 3 OF 5'); assert.equal(run.lives, 1, 'the last heart');
  assert.equal(run.arm.phase, 'yoink'); assert.equal(`YOINK! +${commas(atStake(run))}`, 'YOINK! +163,200');
  assert.deepEqual([3, 0].map((belt) => beltWorth(belt) * payRate(run)), [1500, 300]); // painted on the belts
  assert.ok(run.mama.wakes < Infinity && !(run.mama.stares > 0), 'Mama is waking and does not see it yet: HIDE!');
  assert.ok(run.riders.some((rider) => rider.kind === 'snapper' && !rider.done), 'and a snapper is right behind');
  assert.ok(run.arm.load.some((piece) => piece.kind === 'life'), 'a heart is on its way home');
});

test('and the police photograph is the end of that same night', () => {
  const run = newNight(); playNight(run, thief(), NIGHT.shutter); const player = run.score + atStake(run);
  const whole = newNight(); playNight(whole, thief(), 60);
  assert.equal(whole.over, 'caught'); assert.equal(whole.by, 'mama'); assert.equal(commas(whole.score), '659,400'); assert.equal(whole.score, player, 'the haul came home, and greed did the rest');
  assert.equal(commas(whole.bestHaul), '215,000');
  const rank = rankOf(whole.score); assert.equal(RANKS[rank][1], 'SUSHI BURGLAR'); assert.equal(`${commas(RANKS[rank + 1][0] - whole.score)} TO ${RANKS[rank + 1][1]}`, '140,600 TO CAT BURGLAR');
  assert.equal(floorsOf(1, 7).filter((floor) => !whole.floors.includes(floor)).length, 3, 'NEW FLOORS! on the second night');
});
