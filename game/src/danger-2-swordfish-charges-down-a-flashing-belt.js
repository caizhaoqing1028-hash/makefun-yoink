// A belt flashes red and a blade pokes in at its end. Then the swordfish comes through all at once.
import { ARM_Y, BELTS, BELT_WIDE, LOW_EDGE, TOP_EDGE, beltX } from './sushi-bar.js';
import { armCrosses } from './longer-arm-bigger-haul-bigger-risk.js';
import { SPEEDS } from './5-speeds-each-adds-a-danger.js';
import { put } from './pictures.js';
import { gradient } from './ink.js';

export const SWORD_WARNS = 0.95;
const SWORD_SPEED = 1900;
export const SWORD_LONG = 300;

export function stepSwordfish(run, dt, strike) {
  const every = SPEEDS[run.speed].sword;
  if (every && !run.sword) {
    run.nextSword -= dt;
    if (run.nextSword <= 0) {
      const belt = Math.floor(run.random.next() * BELTS);
      const { way } = run.belts[belt];
      run.sword = { belt, way, warn: 0, nose: way > 0 ? TOP_EDGE : LOW_EDGE, done: false };
      run.nextSword = every * run.random.between(0.8, 1.2);
      run.events.push({ type: 'sword-warns', belt });
    }
  }
  const fish = run.sword;
  if (!fish) return;
  if (fish.warn < SWORD_WARNS) { fish.warn += dt; if (fish.warn >= SWORD_WARNS) run.events.push({ type: 'sword-goes', belt: fish.belt }); return; }
  fish.nose += SWORD_SPEED * fish.way * dt;
  const past = (fish.nose - ARM_Y) * fish.way;
  if (!fish.done && past >= 0) {
    const x = beltX(fish.belt);
    if (past < SWORD_LONG * 0.7) { if (armCrosses(run.arm, x)) { fish.done = true; strike(run, 'swordfish', x, true); } } else { fish.done = true; strike(run, 'swordfish', x, false, run.arm.lastOut[fish.belt]); }
  }
  if (past > 1100) run.sword = null;
}

export function drawSwordfish(pen, fish, time) {
  const x = beltX(fish.belt); const down = fish.way > 0; const flash = 0.5 + 0.5 * Math.sin(time * 26);
  if (fish.warn < SWORD_WARNS) {
    const near = fish.warn / SWORD_WARNS;
    pen.save(); pen.globalCompositeOperation = 'lighter';
    pen.fillStyle = gradient(pen, x - BELT_WIDE / 2, 0, x + BELT_WIDE / 2, 0, 'rgba(255,20,20,0)', `rgba(255,30,24,${0.34 + 0.3 * flash})`, 'rgba(255,20,20,0)'); pen.fillRect(x - BELT_WIDE / 2, 96, BELT_WIDE, 650);
    pen.restore();
    pen.save(); pen.strokeStyle = '#ff4a36'; pen.lineWidth = 7; pen.lineCap = 'round'; pen.setLineDash([26, 26]); pen.lineDashOffset = -time * 420 * fish.way; pen.globalAlpha = 0.65 + 0.35 * flash;
    pen.beginPath(); pen.moveTo(x, 130); pen.lineTo(x, 738); pen.stroke(); pen.restore();
    const poke = (down ? 96 : 760) + (down ? 1 : -1) * (30 + 74 * near) + Math.sin(time * 70) * 4;
    put(pen, down ? 'swordfish' : 'swordfish-up', x, poke, 0, 0.42);
    return;
  }
  pen.save(); pen.globalCompositeOperation = 'lighter';
  for (const [wide, alpha] of [[70, 0.18], [40, 0.25], [16, 0.5]]) { const tail = fish.nose - fish.way * 900; const paint = pen.createLinearGradient(0, tail, 0, fish.nose); paint.addColorStop(0, 'rgba(255,40,20,0)'); paint.addColorStop(1, `rgba(255,70,40,${alpha})`); pen.fillStyle = paint; pen.fillRect(x - wide / 2, Math.min(tail, fish.nose), wide, 900); }
  pen.restore();
  put(pen, down ? 'swordfish' : 'swordfish-up', x, fish.nose, 0, 0.46, 0.52);
}
