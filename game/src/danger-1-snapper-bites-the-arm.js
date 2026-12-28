// The red snapper rides the belt with its mouth opening wider and wider, and snaps when it gets to the arm.
import { ARM_Y, beltX } from './sushi-bar.js';
import { armCrosses } from './longer-arm-bigger-haul-bigger-risk.js';
import { put } from './pictures.js';
import { shine } from './ink.js';

const JAWS = 26;
/** How wide the mouth is open: 0 far away, 1 at the arm. */
export const snapperGape = (rider, way) => (rider.done ? 0 : Math.min(1, Math.max(0, 1 - ((ARM_Y - rider.y) * way - 30) / 230)));

export function stepSnappers(run, strike) {
  for (const rider of run.riders) {
    if (rider.kind !== 'snapper' || rider.done) continue;
    const past = (rider.y - ARM_Y) * run.belts[rider.belt].way;
    if (past < -JAWS) continue;
    const x = beltX(rider.belt);
    if (past <= JAWS) { if (armCrosses(run.arm, x)) { rider.done = true; rider.doneAt = run.moved; rider.bit = true; strike(run, 'snapper', x, true); } continue; }
    rider.done = true; rider.doneAt = run.moved;
    strike(run, 'snapper', x, false, run.arm.lastOut[rider.belt]);
  }
}

/** layer 'fish' is everything but the teeth, 'teeth' goes over the arm. */
export function drawSnapper(pen, rider, way, now, time, layer) {
  const x = beltX(rider.belt); const gape = snapperGape(rider, way); const since = rider.done ? now - rider.doneAt : 9;
  const eager = Math.max(0, gape - 0.35); const jump = rider.done ? Math.max(0, 1 - since / 0.2) : 0;
  const size = 0.36 + 0.045 * gape; const [wide, tall] = [size * (1 + jump * 0.16), size * (1 - jump * 0.14)];
  const sx = x + Math.sin(time * 61 + rider.id) * 3.2 * eager; const y = rider.y + 8; const lean = Math.sin(time * 5 + rider.id * 2) * 0.05;
  if (rider.done) { if (layer === 'fish') put(pen, since < 0.22 || rider.bit ? 'snapper-0' : 'snapper-sulks', x, y, lean, wide, tall); return; }
  const open = Math.min(3, Math.round(gape * 3));
  if (layer === 'fish') { shine(pen, sx, y, 128, `rgba(255,40,20,${0.35 + 0.35 * gape})`); put(pen, `snapper-${open}`, sx, y, lean, wide, tall); }
  if (open && layer === 'teeth') put(pen, `snapper-teeth-${open}`, sx, y, lean, wide, tall);
}
