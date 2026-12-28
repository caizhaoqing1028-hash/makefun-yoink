// The picture gives way on a slow computer, comes back when that did not help, and leaves a fast one alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, newPace } from '../game/keeps-up.js';

/** `cost(level)` is what a picture takes there, in seconds. */
function live(cost, pictures = 1500) { const seen = []; let level = 0; const pace = newPace((look) => { level = LEVELS.indexOf(look); seen.push(level); }); for (let index = 0; index < pictures; index += 1) pace.took(cost(level, index)); return { seen, level }; }

test('a fast computer keeps every dot, a hiccup now and then included', () => {
  assert.deepEqual(live(() => 1 / 60).seen, []); assert.deepEqual(live(() => 1 / 240).seen, []); assert.deepEqual(live((_, index) => (index % 25 === 0 ? 0.05 : 1 / 60)).seen, []);
});
test('a slow one gives up only as much as it needs', () => {
  assert.equal(live((level) => [0.034, 0.0167, 0.0167, 0.0167][level]).level, 1); assert.equal(live((level) => [0.05, 0.034, 0.0167, 0.0167][level]).level, 2); assert.equal(live((level) => [0.08, 0.06, 0.045, 0.034][level]).level, 3);
});
test('when it does not help the picture comes back and stays', () => { assert.deepEqual(live(() => 1 / 30).seen, [1, 0]); });
