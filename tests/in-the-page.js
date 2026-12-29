// Presses real keys on the real page, faster than time. Open game/index.html?still from a static server at the repo's
// root and run: (await import('/tests/in-the-page.js')).default(). The two parts, 'keys' and 'runs', can also be asked
// for one by one, in two windows at the same time.
import { watchful } from './players.mjs';

export default async function checkPage(part = 'both') {
  const { game, update, draw } = window.yoink; const canvas = document.getElementById('bar'); const notes = []; const FRAME = 1 / 60;
  const key = (type, code = 'Space', more = {}) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true, ...more }));
  const mouse = (type) => canvas.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1 }));
  const wait = (seconds, each) => { for (let t = 0; t < seconds; t += FRAME) { each?.(); update(FRAME); } };
  const until = (screen, limit = 80, each) => { let t = 0; while (game.screen !== screen && t < limit) { each?.(); update(FRAME); t += FRAME; } return t; };
  const check = (what, fine) => { notes.push(`${fine ? 'ok ' : 'NOT OK'} ${what}`); };

  if (part !== 'runs') checkKeys();
  if (part !== 'keys') checkRuns();
  return notes.join('\n');

  function checkKeys() {
    // 0. nobody at the bar at all: the house plays a floor by itself, then it is the title's turn again, then another floor
    const [best, night, lessons, shows] = [game.best, game.night, game.lessons, game.shows]; const limit = shows ? 8 : 12; game.screen = 'title'; game.since = 0;
    const waited = until('show', 20, draw); const floor = game.show?.floor; check('left alone, the title makes way for a show', Math.abs(waited - limit) < 0.1);
    const lasted = until('title', 20, () => { if (Math.random() < 0.1) draw(); }); check('which is over after 14 seconds at most and leaves no trace', lasted > 12 && lasted < 14 && game.best === best && game.night === night && game.lessons === lessons && !game.run);
    until('show', 20); check('the next one is on another floor', game.show.floor !== floor); wait(4, draw); key('keydown'); update(FRAME); draw();
    check('one press in the middle of it, and it is the real thing', game.screen === 'play' && game.run !== game.show.run && game.run.score === 0 && game.run.lives === 3 && game.run.clock < 0.1); key('keyup'); until('over', 90);

    // 1. nobody touches the key
    game.screen = 'title'; wait(0.5); key('keydown'); key('keyup'); check('a press starts the run within 0.7 s', until('play', 2) < 0.7);
    check('left alone it lasts 60 seconds', Math.abs(until('ending') - 60) < 0.05); until('over', 3); check('and ends with the time, not with a bite', game.result.how === 'time' && game.result.score === 0);
    wait(0.2); key('keydown'); key('keyup'); wait(0.1); check('a press in the first moment of the photo is ignored', game.screen === 'over');
    wait(0.3); key('keydown'); update(FRAME); check('after that one press plays again at once', game.screen === 'play'); key('keyup');

    // 2. the key held, repeated, doubled, lost
    wait(1); key('keydown'); wait(0.4); for (let i = 0; i < 20; i += 1) key('keydown', 'Space', { repeat: true }); check('holding reaches', game.run.arm.phase === 'reach');
    key('keydown', 'ArrowLeft'); key('keyup'); wait(0.05); check('a second key keeps holding', game.run.arm.phase === 'reach'); key('keyup', 'ArrowLeft'); wait(0.03); check('letting go of both lets go', game.run.arm.phase !== 'reach'); wait(0.6);
    key('keydown'); wait(0.3); window.dispatchEvent(new Event('blur')); wait(0.05); check('losing the window lets go', game.run.arm.phase !== 'reach'); key('keyup'); wait(0.6);
    mouse('pointerdown'); wait(0.3); const reached = game.run.arm.phase === 'reach'; mouse('pointerup'); wait(0.05); check('mouse and finger work too', reached && game.run.arm.phase !== 'reach'); wait(0.6);

    // 3. pause and sound
    const before = game.run.clock; key('keydown', 'KeyP'); wait(1); draw(); check('P stops the clock', game.paused && game.run.clock - before < 0.02); key('keydown'); key('keyup'); update(FRAME); check('and the key goes on', !game.paused);
    key('keydown', 'KeyM'); key('keydown', 'KeyM'); update(FRAME);

    // 4. still holding when the bell goes
    until('play', 5); key('keydown'); game.run.clock = 59.5; game.run.lives = 3; until('ending', 3); until('over', 3); wait(1.5); check('holding on through the end does not start a new run', game.screen === 'over'); key('keyup'); key('keydown'); update(FRAME); check('a new press does', game.screen === 'play'); key('keyup');

    // 5. and if the player has gone away
    key('keyup'); until('over', 90); const stayed = until('title', 60, () => { if (Math.random() < 0.05) draw(); }); draw(); check('the photo is there for 40 seconds, then the title is back', Math.abs(stayed - 40) < 0.1 && until('show', 20) < 12.1); key('keydown'); key('keyup'); update(FRAME); check('from where one press starts a run', game.screen === 'play');

    // 6. any window
    const size = [canvas.width, canvas.height]; window.dispatchEvent(new Event('resize')); draw(); check('a resize keeps the picture whole', canvas.width === size[0] && canvas.width / canvas.height === 1.6);
  }

  function checkRuns() {
    // 7. ten runs in a row, played with the key
    game.screen = 'title'; wait(0.5); key('keydown'); key('keyup'); until('play', 2);
    let best = 0; let good = true; let wentWell = 0;
    for (let round = 0; round < 10; round += 1) {
      const player = watchful({ spare: 0.22, shaky: 0.2, blind: 0.12, seed: round + 3 }); let held = false;
      until('over', 80, () => { const want = game.screen === 'play' && player(game.run); if (want !== held) { held = want; key(want ? 'keydown' : 'keyup'); } });
      if (held) { key('keyup'); held = false; }
      best = Math.max(best, game.result.score); good &&= game.screen === 'over' && game.result.score > 0 && game.best >= best; wentWell += game.result.how === 'time' ? 1 : 0;
      draw(); wait(0.5); key('keydown'); key('keyup'); update(FRAME); good &&= game.screen === 'play' && game.run.score === 0 && game.run.lives === 3 && game.view.shown === 0;
    }
    check(`ten runs, each from start to photo and straight on (${wentWell} got away, best ${best})`, good);
  }
}
