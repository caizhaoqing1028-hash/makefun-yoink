// Somebody who has asked the computer for less movement does not get a shaking screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const wish = { matches: false }; globalThis.matchMedia = () => wish;
const { jolt, newFeel, shaken, stepFeel } = await import('../game/hit-stop-squash-flying-rice.js');
const worst = () => { const feel = newFeel(); jolt(feel, 26, 0.5); const flash = feel.flash; let far = 0; for (let step = 0; step < 120; step += 1) { stepFeel(feel, 1 / 120); far = Math.max(far, ...shaken(feel).map(Math.abs)); } return [far, flash]; };

test('a bite shakes the picture, and hardly does for those who want less movement', () => {
  const [far, flash] = worst(); assert.ok(far > 12, `${far}`); assert.equal(flash, 0.5);
  wish.matches = true; const [little, glimmer] = worst(); assert.ok(little < 5.3, `${little}`); assert.ok(glimmer < 0.2, `${glimmer}`);
});
