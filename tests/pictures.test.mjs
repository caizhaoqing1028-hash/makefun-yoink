// Every number that can be read on the screenshots, played again from the start of that night.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NIGHT, newNight, playNight, thief } from './camera.js';
import { atStake } from '../game/a-60-second-run.js';
import { SPEEDS } from '../game/5-speeds-each-adds-a-danger.js';
import { commas } from '../game/labels.js';
import { beltWorth } from '../game/longer-arm-bigger-haul-bigger-risk.js';
import { payRate, secondsLeft } from '../game/last-10-seconds-pay-double.js';
import { RANKS, rankOf } from '../game/game-over-police-photo-and-rank.js';

test('the gameplay picture tells the truth', () => {
  const run = newNight(); playNight(run, thief(), NIGHT.shutter);
  assert.equal(commas(run.score), '148,200'); assert.equal(Math.ceil(secondsLeft(run)), 20);
  assert.equal(`SPEED ${run.speed + 1} OF ${SPEEDS.length}`, 'SPEED 4 OF 5'); assert.equal(run.lives, 2);
  assert.equal(`LET GO FOR +${commas(atStake(run))}`, 'LET GO FOR +34,100');
  const worth = run.arm.load.map((piece) => piece.worth); assert.equal(worth.length, 11); assert.equal(worth.reduce((a, b) => a + b, 0) * worth.length, 34100);
  assert.deepEqual([3, 2, 1, 0].map((belt) => beltWorth(belt) * payRate(run)), [500, 300, 200, 100]); // painted on the belts
  assert.ok(run.riders.some((rider) => rider.kind === 'snapper' && !rider.done)); assert.ok(run.octopus.tied > 0); assert.ok(run.sword.warn > 0, 'three dangers of three kinds');
});

test('and so does the police photograph', () => {
  const run = newNight(); playNight(run, thief(), 60);
  assert.equal(run.over, 'caught'); assert.equal(run.by, 'snapper'); assert.equal(commas(run.score), '244,200');
  assert.equal(commas(run.bestHaul), '76,800'); assert.equal(run.eaten, 97);
  const rank = rankOf(run.score); assert.equal(RANKS[rank][1], 'CAT BURGLAR'); assert.equal(`${commas(RANKS[rank + 1][0] - run.score)} TO ${RANKS[rank + 1][1]}`, '5,800 TO MASTER THIEF');
});
