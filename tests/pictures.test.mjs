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
  assert.equal(commas(run.score), '117,300'); assert.equal(Math.ceil(secondsLeft(run)), 27);
  assert.equal(`SPEED ${run.speed + 1} OF ${SPEEDS.length}`, 'SPEED 3 OF 5'); assert.equal(run.lives, 1);
  assert.equal(`LET GO FOR +${commas(atStake(run))}`, 'LET GO FOR +17,600');
  const worth = run.arm.load.map((piece) => piece.worth); assert.equal(worth.reduce((a, b) => a + b, 0) * worth.length, 17600);
  assert.ok(run.riders.some((rider) => rider.kind === 'snapper' && !rider.done)); assert.ok(run.octopus.tied > 0); assert.ok(run.sword.warn > 0, 'three dangers of three kinds');
});

test('and so does the police photograph', () => {
  const run = newNight(); playNight(run, thief(), 60);
  assert.equal(run.over, 'caught'); assert.equal(run.by, 'snapper'); assert.equal(commas(run.score), '245,900');
  assert.equal(commas(run.bestHaul), '57,200'); assert.equal(run.eaten, 88);
  const rank = rankOf(run.score); assert.equal(RANKS[rank][1], 'CAT BURGLAR'); assert.equal(`${commas(RANKS[rank + 1][0] - run.score)} TO NEXT RANK`, '4,100 TO NEXT RANK');
});
