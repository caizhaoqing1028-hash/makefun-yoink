// The ranks and their hats.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RANKS, hatFor, rankOf } from '../game/ranks.js';

const frames = JSON.parse(readFileSync(new URL('../game/art/frames.json', import.meta.url), 'utf8'));

test('every rank costs more than the one before it', () => {
  for (let index = 1; index < RANKS.length; index += 1) assert.ok(RANKS[index][0] > RANKS[index - 1][0]);
  RANKS.forEach(([score], index) => { assert.equal(rankOf(score), index); if (index) assert.equal(rankOf(score - 1), index - 1); });
});

test('every rank above the first has a hat of its own, and the picture of it is there', () => {
  const hats = RANKS.slice(1).map((rank) => rank[2]);
  assert.equal(RANKS[0][2], ''); assert.equal(new Set(hats).size, RANKS.length - 1);
  for (const hat of hats) { assert.ok(frames[`hat-${hat}`], hat); assert.ok(existsSync(new URL(`../game/art/hat-${hat}.webp`, import.meta.url)), hat); }
});

test('the hat goes with the score', () => {
  assert.equal(hatFor(0), ''); assert.equal(hatFor(49999), ''); assert.equal(hatFor(50000), 'toque'); assert.equal(hatFor(5e6), 'crown'); assert.equal(hatFor(9e9), 'crown');
});
