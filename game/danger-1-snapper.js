// The red snapper rides the belt with its mouth opening wider and wider, and snaps when it gets to the arm. An arm that
// is already on its way home slips out from between the teeth, unless they are right over it, and the snapper that is
// left behind jumps after it and bites the air.
import './danger-2-swordfish.js'; // the dangers load in the order in which they were made
import { LEVELS } from './5-levels-each-faster-with-a-new-danger.js';
import { ARM_Y, BIG, beltX } from './sushi-bar.js';
import { armCrosses } from './longer-arm-bigger-haul-bigger-risk.js';
import { put, putDanger, shine } from './neon-ink.js';

/** How far ahead of its middle it can bite. */
export const JAWS = 32;
const LEAP = 1300;
/** An empty paw pulled out this short a time before still makes the jaws shut. */
const FOOLED_SECONDS = 0.15;
/** Seconds until its teeth meet an arm that stays where it is. */
export const bitesIn = (run, rider) => ((ARM_Y - rider.y) * run.belts[rider.belt].way - JAWS) / LEVELS[run.level].belt;
/** How wide the mouth is open: 0 far away, 1 at the arm. */
export const snapperGape = (rider, way) => (rider.done ? 0 : Math.min(1, Math.max(0, 1 - ((ARM_Y - rider.y) * way - 30) / 230)));

export function stepSnappers(run, dt, strike) {
  const shut = (rider, hit) => { rider.done = true; rider.doneAt = run.moved; rider.bit = strike(run, 'snapper', beltX(rider.belt), hit); };
  for (const rider of run.riders) {
    if (rider.kind !== 'snapper' || rider.done) continue;
    const { way } = run.belts[rider.belt]; const past = (rider.y - ARM_Y) * way; const there = armCrosses(run.arm, beltX(rider.belt));
    if (run.arm.flees?.rider === rider && !there && past < 0) { rider.y += way * Math.min(-past, LEAP * dt); if (past + LEAP * dt >= 0) shut(rider, false); continue; }
    if (past < -JAWS) continue;
    if (there && run.arm.phase === 'yoink' && past < 0) continue;
    if (!rider.near) { // the arm was here a blink ago: it snaps at nothing
      rider.near = true;
      if (!there && run.moved - run.arm.lastOut[rider.belt] < FOOLED_SECONDS) { shut(rider, false); continue; }
    }
    if (past > JAWS) shut(rider, false); else if (there) shut(rider, true);
  }
}

/** layer 'fish' is everything but the teeth, 'teeth' goes over the arm. `iced`: 1 it sits in a block of ice, 2 the ice is about to give. */
export function drawSnapper(pen, rider, way, now, time, layer, iced = 0) {
  if (iced) { drawFrozen(pen, rider, way, time, layer, iced > 1); return; }
  const x = beltX(rider.belt); const gape = snapperGape(rider, way); const since = rider.done ? now - rider.doneAt : 9;
  const eager = Math.max(0, gape - 0.35); const jump = rider.done ? Math.max(0, 1 - since / 0.2) : 0;
  const size = (0.36 + 0.045 * gape) * BIG; const [wide, tall] = [size * (1 + jump * 0.16), size * (1 - jump * 0.14)];
  const sx = x + Math.sin(time * 61 + rider.id) * 3.2 * eager; const y = rider.y + 8; const lean = Math.sin(time * 5 + rider.id * 2) * 0.05;
  if (rider.done) { if (layer === (rider.bit ? 'teeth' : 'fish')) put(pen, since < 0.22 || rider.bit ? 'snapper-0' : 'snapper-sulks', x, y, lean, rider.bit ? wide * 1.12 : wide, rider.bit ? tall * 1.12 : tall); return; }
  const open = Math.min(3, Math.round(gape * 3));
  if (layer === 'fish') { shine(pen, sx, y, 128 * BIG, `rgba(255,40,20,${0.35 + 0.35 * gape})`); putDanger(pen, `snapper-${open}`, sx, y, lean, wide, tall, { size: 0.5 }); }
  if (open && layer === 'teeth') put(pen, `snapper-teeth-${open}`, sx, y, lean, wide, tall);
}
/** Mouth open, eyes wide, and not going anywhere. */
function drawFrozen(pen, rider, way, time, layer, melts) {
  if (layer !== 'fish') return;
  const x = beltX(rider.belt) + (melts ? Math.sin(time * 70 + rider.id) * 3.5 : 0); const y = rider.y + 6; const lean = Math.sin(rider.id * 2.4) * 0.1; const size = 0.385 * BIG;
  shine(pen, x, y, 130, 'rgba(90,215,255,0.8)', 0.7); const open = rider.done ? 0 : Math.max(1, Math.min(3, Math.round(snapperGape(rider, way) * 3)));
  put(pen, `snapper-${open}`, x, y, lean, size * 0.92); if (open) put(pen, `snapper-teeth-${open}`, x, y, lean, size * 0.92); put(pen, 'ice-block', x, y, lean, size);
}
