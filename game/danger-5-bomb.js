// A bomb rides along between the sushi and sticks to the arm like all the rest. Its fuse burns for three beats, white,
// white, gold: exactly as long as the ring takes to close. Get it home in time and the cat swallows it. That pays well.
import './danger-6-searchlight.js'; // the dangers load in the order in which they were made
import { ARM_Y, BIG, beltX } from './sushi-bar.js';
import { goldenSeconds } from './a-close-call-doubles-the-haul.js';
import { howOften } from './5-levels-each-faster-with-a-new-danger.js';
import { put, putDanger, shine } from './neon-ink.js';

export const BOMB_WORTH = 800;
const BEATS = 3;
/** A bomb never lies next to the cat: whoever wants one has to reach for it. */
const FROM_BELT = 1;
/** The end of the fuse, seen from the middle of the bomb. */
const TIP = [60, -71];

export const fuseSeconds = (run) => BEATS * goldenSeconds(run);
/** Seconds until the first bomb on the arm goes off, or Infinity. It burns only while the arm is out there. */
export const blowsIn = (run) => run.arm.load.reduce((soon, piece) => (piece.kind === 'bomb' ? Math.min(soon, piece.fuse ?? fuseSeconds(run)) : soon), Infinity);

export function stepBombs(run, dt, strike) {
  const every = howOften(run, 'bomb');
  if (every && !run.row && !run.calm && !run.lastCall) {
    run.nextBomb -= dt;
    const free = run.belts.map((_, belt) => belt).filter((belt) => belt >= FROM_BELT && !run.belts[belt].queue.length);
    if (run.nextBomb <= 0 && free.length) { run.belts[run.random.pick(free)].queue.push('bomb'); run.nextBomb = every * run.random.between(0.8, 1.2); }
  }
  if (run.arm.phase !== 'reach') return;
  let gone = null;
  for (const piece of run.arm.load) if (piece.kind === 'bomb') { piece.fuse = (piece.fuse ?? fuseSeconds(run)) - dt; if (piece.fuse <= 0) gone ??= piece; }
  if (gone && !strike(run, 'bomb', gone.x, true)) run.arm.load = run.arm.load.filter((piece) => piece !== gone); // it went off inside the bubble
}

/** The fuse spits. `left` of it is still there: the less, the wilder. */
export function drawBomb(pen, x, y, size, time, { left = 1, turn = 0, id = 0 } = {}) {
  const hurry = 1 - left; const beat = 0.5 + 0.5 * Math.sin(time * (9 + 34 * hurry * hurry) + id); const swell = 1 + 0.05 * beat * (1 + 2 * hurry);
  shine(pen, x, y, 96 * size * (1 + 0.4 * hurry), 'rgba(255,40,16,0.7)', 0.5 + 0.5 * beat * (0.4 + 0.6 * hurry));
  putDanger(pen, 'bomb', x, y, turn, size * swell, size * swell, { size: 0.66 });
  if (hurry > 0.02) { pen.save(); pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = 0.55 * hurry * beat; put(pen, 'bomb', x, y, turn, size * swell); pen.restore(); }
  const burnt = 0.34 * hurry; const [dx, dy] = [TIP[0] * (1 - burnt), TIP[1] * (1 - burnt * 0.4)]; const c = Math.cos(turn); const s = Math.sin(turn);
  spark(pen, x + (dx * c - dy * s) * size * swell, y + (dx * s + dy * c) * size * swell, (15 + 9 * hurry) * size, time * 40 + id * 7);
}

function spark(pen, x, y, size, dice) {
  shine(pen, x, y, size * 3.2, 'rgba(255,190,70,0.95)');
  pen.save(); pen.translate(x, y); pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round';
  for (let ray = 0; ray < 9; ray += 1) {
    const way = ray * 0.698 + Math.sin(dice * 0.31 + ray * 2.3) * 0.5; const far = size * (1.1 + 1.1 * Math.abs(Math.sin(dice * 0.73 + ray * 4.1)));
    pen.strokeStyle = ray % 2 ? '#ffd84a' : '#fff6d8'; pen.lineWidth = size * 0.17; pen.beginPath(); pen.moveTo(Math.cos(way) * size * 0.35, Math.sin(way) * size * 0.35); pen.lineTo(Math.cos(way) * far, Math.sin(way) * far); pen.stroke();
  }
  pen.fillStyle = '#ffffff'; pen.beginPath(); pen.arc(0, 0, size * 0.42, 0, Math.PI * 2); pen.fill(); pen.restore();
}

/** One that rides by on its plate. */
export const drawRidingBomb = (pen, rider, time) => { put(pen, 'plate', beltX(rider.belt), rider.y, 0, 0.86 * BIG); drawBomb(pen, beltX(rider.belt), rider.y - 4, 0.8 * BIG, time, { turn: Math.sin(time * 6 + rider.id) * 0.07, id: rider.id }); };
/** Where to look for the one that goes off first. */
export const bombAt = (run) => { const first = run.arm.load.filter((piece) => piece.kind === 'bomb').sort((a, b) => (a.fuse ?? 9) - (b.fuse ?? 9))[0]; return [first?.at ?? first?.x ?? run.arm.paw, ARM_Y]; };
