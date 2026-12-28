// Every number that can be read on the screenshots, played again from the start of that night.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NIGHT, newNight, playNight, thief } from './camera.js';
import { atStake } from '../game/a-60-second-run.js';
import { secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { SPEEDS } from '../game/5-speeds-each-adds-a-danger.js';
import { commas } from '../game/labels.js';

test('the gameplay picture tells the truth', () => {
  const run = newNight(); playNight(run, thief(), NIGHT.shutter);
  assert.equal(commas(run.score), '166,200'); assert.equal(Math.ceil(secondsLeft(run)), 31);
  assert.equal(`SPEED ${run.speed + 1} OF ${SPEEDS.length}`, 'SPEED 3 OF 5'); assert.equal(run.lives, 2);
  assert.equal(`LET GO FOR +${commas(atStake(run))}`, 'LET GO FOR +28,000');
  const worth = run.arm.load.map((piece) => piece.worth); assert.equal(worth.reduce((a, b) => a + b, 0) * worth.length, 28000);
  assert.equal(run.riders.filter((rider) => rider.kind === 'snapper' && !rider.done).length, 2); assert.ok(run.octopus);
});

test('and so does the police photograph', () => {
  const run = newNight(); playNight(run, thief(), 60);
  assert.equal(run.over, 'caught'); assert.equal(run.by, 'snapper'); assert.equal(commas(run.score), '299,900');
  assert.equal(commas(run.bestHaul), '72,000'); assert.equal(run.eaten, 94);
});
