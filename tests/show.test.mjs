// When nobody plays the house does, and what it shows has to be worth seeing: these are fixed nights, and other rules would
// make other nights of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOWS, newShow, stepShow } from '../game/nobody-plays-so-the-cat-does.js';
import { FLOORS } from '../game/5-levels-each-faster-with-a-new-danger.js';

function watch(which, dt = 1 / 60) {
  const show = newShow(which); const seen = []; let more = true; let pictures = 0;
  while (more) { more = stepShow(show, dt, (event) => seen.push({ at: show.run.clock - show.starts, ...event })); pictures += 1; assert.ok(pictures < 5000, 'a show ends'); }
  return { show, all: (type) => seen.filter((event) => event.type === type) };
}

test('every floor of the house has its show', () => assert.deepEqual(SHOWS.map(([floor]) => floor).sort(), Object.keys(FLOORS).sort()));

for (const [which, [floor, danger]] of SHOWS.entries()) {
  test(`${floor}: bitten once by the ${danger}, then away by a hair, then all the gold`, () => {
    const { show, all } = watch(which); const [bite, ...others] = all('bite');
    assert.equal(others.length, 0, 'one bite is enough'); assert.equal(bite.danger, danger); assert.ok(bite.dropped.length >= 2, 'something is lost by it'); assert.ok(bite.at > 2 && bite.at < 7.7);
    assert.ok(all('close').filter(({ at }) => at > bite.at).length >= 2, 'and then it knows better'); const [jackpot] = all('jackpot'); assert.ok(jackpot);
    const prize = all('eat').find(({ at }) => at > jackpot.at); assert.ok(prize.close >= 3 && prize.gold && prize.at < 11.8, 'the gold comes home in time to be admired'); assert.ok(show.run.lives >= 2);
    if (floor !== 'bar') assert.equal(all('toy').length, 1, 'with the toy of the floor');
  });
}

test('a show is the same on every screen', () => { for (const which of [0, 3, 7]) assert.equal(watch(which, 1 / 144).show.run.score, watch(which, 1 / 31).show.run.score); });
