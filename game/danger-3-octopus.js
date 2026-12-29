// The octopus sits on a rail under the arm. It does not chase: it winds one turn, two turns, three turns round an arm
// that stays too long. Be quick past it.
import './danger-4-chef.js'; // the dangers load in the order in which they were made
import { ARM_Y, BELTS, BELT_WIDE, BIG, beltX } from './sushi-bar.js';
import { armCrosses } from './longer-arm-bigger-haul-bigger-risk.js';
import { howOften } from './5-levels-each-faster-with-a-new-danger.js';
import { isSafe } from './6-power-ups-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';
import { putDanger, shine } from './neon-ink.js';

export const OCTOPUS_PATIENCE = 0.85; // seconds of arm until the third turn is tight
export const TURNS = 3;
const CLIMBS = 0.5;
const STAYS = 5;
/** Seconds until the last turn is tight round an arm that stays where it is. */
export const tiesIn = (octopus) => (1 - octopus.tied) * OCTOPUS_PATIENCE + Math.max(0, CLIMBS - octopus.age);

export function stepOctopus(run, dt, strike) {
  const every = howOften(run, 'octopus');
  if (!run.octopus) {
    if (!every || run.row || isSafe(run)) return;
    run.nextOctopus -= dt;
    if (run.nextOctopus > 0) return;
    let rail = Math.floor(run.random.next() * (BELTS - 1));
    if (rail === run.lastRail) rail = (rail + 1) % (BELTS - 1);
    run.lastRail = rail;
    run.octopus = { rail, x: beltX(rail) - BELT_WIDE / 2, age: 0, tied: 0, leaving: false, gone: 0 };
    run.nextOctopus = every;
    run.events.push({ type: 'octopus-comes', x: run.octopus.x });
    return;
  }
  const { octopus } = run;
  octopus.age += dt;
  if ((octopus.age > STAYS || run.row) && octopus.tied === 0 || !every) octopus.leaving = true;
  if (octopus.leaving) { octopus.tied = Math.max(0, octopus.tied - dt * 4); octopus.gone += dt; if (octopus.gone > 0.45) run.octopus = null; return; }
  if (octopus.age < CLIMBS) return;
  const before = Math.ceil(octopus.tied * TURNS);
  if (armCrosses(run.arm, octopus.x)) {
    octopus.tied += dt / OCTOPUS_PATIENCE;
    if (Math.ceil(octopus.tied * TURNS) > before && octopus.tied < 1) run.events.push({ type: 'octopus-winds', x: octopus.x, turn: before + 1 });
    if (octopus.tied >= 1) { octopus.tied = 1; octopus.held = true; octopus.leaving = true; strike(run, 'octopus', octopus.x, true); }
  } else {
    if (run.arm.flees?.danger === 'octopus') { octopus.leaving = true; strike(run, 'octopus', octopus.x, false); }
    octopus.tied = Math.max(0, octopus.tied - dt / 0.35);
  }
}

/** It leaps up from behind the counter, lands with a wobble, and goes back down the same way. */
export function drawOctopus(pen, octopus, time) {
  const leap = Math.min(1, octopus.age / CLIMBS); const down = Math.min(1, octopus.gone / 0.45); const landed = octopus.age - CLIMBS;
  const up = (1 - (1 - leap) ** 2.6) * (1 - down * down); const y = ARM_Y + 98 * BIG + (1 - up) * 330;
  const spring = leap < 1 ? 1 - 0.2 * Math.sin(Math.PI * leap) : 1 + 0.2 * Math.exp(-landed * 7) * Math.sin(landed * 24) + 0.02 * Math.sin(time * 7) - 0.16 * down;
  pen.save();
  shine(pen, octopus.x, y, 120 * BIG, 'rgba(255,40,20,0.5)', up);
  const grip = octopus.tied > 0; const shake = octopus.tied * 3 * Math.sin(time * 70);
  putDanger(pen, grip ? 'octopus-holds' : 'octopus', octopus.x + shake, y, Math.sin(time * 3) * 0.04, 0.54 * BIG * spring, 0.54 * BIG * (2 - spring), { size: 0.675 });
  pen.restore();
}

/** The turns that lie over the arm. */
export function drawTurns(pen, octopus, height, time) {
  for (let turn = 0; turn < TURNS; turn += 1) {
    const done = Math.min(1, Math.max(0, octopus.tied * TURNS - turn));
    if (done <= 0) continue;
    const pull = 1.12 - 0.12 * done; const at = octopus.x + [2, -42, 47][turn];
    pen.save(); pen.globalAlpha *= Math.min(1, done * 3); putDanger(pen, 'octopus-coil', at, height + Math.sin(time * 40 + turn) * octopus.tied * 1.5, 0, 0.95 * BIG * pull, (0.4 + 0.62 * done) * BIG * pull, { size: 1.2, hot: 0.85 }); pen.restore();
  }
}
