// Every number that can be read on the screenshots, played again from the start of that night.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NIGHT, newNight, playNight, thief } from './camera.js';
import { atStake } from '../game/a-60-second-run.js';
import { LEVELS, floorsOf } from '../game/5-levels-each-faster-new-dangers.js';
import { commas } from '../game/labels.js';
import { PAW_FULL } from '../game/sushi-bar.js';
import { secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { RANKS, rankOf } from '../game/ranks.js';

test('the gameplay picture tells the truth', () => {
  const run = newNight(); playNight(run, thief(), NIGHT.shutter);
  assert.equal(commas(run.score), '361,900'); assert.equal(Math.ceil(secondsLeft(run)), 31);
  assert.equal(`LEVEL ${run.level + 1}/${LEVELS.length}`, 'LEVEL 3/5'); assert.equal(run.lives, 1, 'the last heart');
  assert.equal(run.arm.phase, 'reach', 'the key is still down: LET GO!'); assert.equal(run.arm.paw, PAW_FULL, 'at full stretch');
  assert.ok(run.mama.wakes < Infinity && !(run.mama.stares > 0), 'Mama is waking and does not see it yet'); assert.equal(run.mama.wakes.toFixed(1), '0.4', 'MAMA BITES IN 0.4 SEC');
  const worth = run.arm.load.map((piece) => piece.worth); const plain = worth.reduce((a, b) => a + b, 0) * worth.length * 3; // level 3 pays three times as much
  assert.equal(worth.length, 6); assert.equal(`+${commas(atStake(run))} ×${atStake(run) / plain}`, '+57,600 ×2');
});

test('and the police photograph is the end of that same night', () => {
  const run = newNight(); playNight(run, thief(), 60);
  assert.equal(run.over, 'caught'); assert.equal(run.by, 'mama'); assert.ok(run.clock - NIGHT.shutter < 0.6, 'it did not let go'); assert.equal(commas(run.score), '361,900', 'so the haul is lost');
  assert.equal(commas(run.lost), '57,600', 'as much as the picture before it promised'); assert.ok(run.lost > 400000 - run.score, 'it would have been enough for the next rank');
  assert.equal(commas(run.bestHaul), '135,000');
  const rank = rankOf(run.score); assert.equal(RANKS[rank][1], 'SNACK SNATCHER'); assert.equal(`${commas(RANKS[rank + 1][0] - run.score)} TO ${RANKS[rank + 1][1]}`, '38,100 TO SUSHI BANDIT');
  assert.equal(`LEVEL ${run.level + 1} OF 5, ${Math.floor(run.clock)} SEC`, 'LEVEL 3 OF 5, 29 SEC'); assert.equal(commas(run.lost), '57,600');
  assert.equal(floorsOf(1, 7).filter((floor) => !run.floors.includes(floor)).length, 3, 'and the second night has new floors');
});
