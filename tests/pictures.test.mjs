// Every number that can be read on the screenshots, played again from the start of that night.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NIGHT, newNight, playNight, thief } from './camera.js';
import { atStake } from '../game/a-60-second-run.js';
import { secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { SPEEDS } from '../game/5-speeds-each-adds-a-danger.js';
import { commas } from '../game/labels.js';
import { RANKS, rankOf } from '../game/game-over-police-photo-and-rank.js';

test('the gameplay picture tells the truth', () => {
  const run = newNight(); playNight(run, thief(), NIGHT.shutter);
  assert.equal(commas(run.score), '293,300'); assert.equal(Math.ceil(secondsLeft(run)), 28);
  assert.equal(`SPEED ${run.speed + 1} OF ${SPEEDS.length}`, 'SPEED 3 OF 5'); assert.equal(run.lives, 2);
  assert.equal(`LET GO FOR +${commas(atStake(run))}`, 'LET GO FOR +25,200');
  const worth = run.arm.load.map((piece) => piece.worth); assert.equal(worth.reduce((a, b) => a + b, 0) * worth.length, 25200);
  assert.equal(run.riders.filter((rider) => rider.kind === 'snapper' && !rider.done).length, 2); assert.ok(run.octopus);
});

test('and so does the police photograph', () => {
  const run = newNight(); playNight(run, thief(), 60);
  assert.equal(run.over, 'caught'); assert.equal(run.by, 'snapper'); assert.equal(commas(run.score), '509,500');
  assert.equal(commas(run.bestHaul), '93,500'); assert.equal(run.eaten, 138);
  const rank = rankOf(run.score); assert.equal(RANKS[rank][1], 'MASTER THIEF'); assert.equal(`${commas(RANKS[rank + 1][0] - run.score)} TO ${RANKS[rank + 1][1]}`, '10,500 TO MOST WANTED');
});
