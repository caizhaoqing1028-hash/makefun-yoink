// A long knife goes up over all the belts at once. Whoever still has an arm out there loses the lot.
import './danger-5-bomb.js'; // the dangers load in the order in which they were made
import { ARM_Y, BELT_RIGHT, PAW_HOME } from './sushi-bar.js';
import { armCrosses } from './longer-arm-bigger-haul-bigger-risk.js';
import { howOften } from './5-levels-each-faster-with-a-new-danger.js';
import { gradient, putDanger, shine } from './neon-ink.js';

export const CHEF_WARNS = 1.25;
const CHEF_RESTS = 0.45;
/** An arm this short is out of his way. */
export const AWAY_FROM_THE_CHEF = 58;
/** Seconds until the knife comes down. */
export const chopsIn = (chef) => CHEF_WARNS - chef.warn;

export function stepChef(run, dt, strike) {
  const every = howOften(run, 'chef');
  if (!run.chef) {
    if (!every || run.row) return;
    run.nextChef -= dt;
    if (run.nextChef <= 0) { run.chef = { warn: 0, down: 0 }; run.nextChef = every - CHEF_WARNS - CHEF_RESTS; run.events.push({ type: 'chef-warns' }); }
    return;
  }
  const { chef } = run;
  if (chef.warn < CHEF_WARNS) {
    chef.warn += dt;
    if (chef.warn >= CHEF_WARNS) {
      run.events.push({ type: 'chop' });
      const out = armCrosses(run.arm, PAW_HOME - AWAY_FROM_THE_CHEF);
      strike(run, 'chef', out ? (run.arm.paw + PAW_HOME) / 2 : 400, out);
    }
    return;
  }
  chef.down += dt;
  if (chef.down > CHEF_RESTS) run.chef = null;
}

/** Where the blade is: it slides in, trembles, draws back and falls. */
function bladeY(chef) {
  const ready = ARM_Y - 206;
  if (chef.warn >= CHEF_WARNS) return ARM_Y - 34 - Math.max(0, chef.down - 0.26) * 2400;
  const t = chef.warn / CHEF_WARNS;
  if (t < 0.25) return ready - 330 * (1 - t / 0.25) ** 2;
  return ready - Math.max(0, (t - 0.8) / 0.2) ** 2 * 46;
}

/** He stands behind the counter, far left, as far from the cat as can be. */
export function drawChefHimself(pen, chef, time) {
  const up = Math.min(1, chef.warn / 0.22) * (1 - Math.min(1, chef.down / CHEF_RESTS) ** 2); const near = Math.min(1, chef.warn / CHEF_WARNS);
  const rage = chef.down ? 0 : Math.sin(time * 60) * 3 * near;
  shine(pen, 92, 690, 190, `rgba(255,40,20,${0.45 * up})`);
  putDanger(pen, 'chef', 92 + rage, 668 + (1 - up) * 320 - (chef.down ? 0 : near * 12), chef.down ? 0.1 : -0.05 + 0.03 * Math.sin(time * 9), 0.84, 0.84 * (chef.down && chef.down < 0.12 ? 0.86 : 1), { size: 0.84 });
}

export function drawChef(pen, chef, time) {
  const near = Math.min(1, chef.warn / CHEF_WARNS); const y = bladeY(chef); const flash = 0.5 + 0.5 * Math.sin(time * (18 + 26 * near));
  if (!chef.down) {
    pen.save(); pen.globalCompositeOperation = 'lighter';
    pen.fillStyle = gradient(pen, 0, ARM_Y - 70, 0, ARM_Y + 70, 'rgba(255,20,20,0)', `rgba(255,30,24,${(0.2 + 0.4 * flash) * near})`, 'rgba(255,20,20,0)'); pen.fillRect(0, ARM_Y - 70, BELT_RIGHT, 140);
    pen.restore();
    pen.save(); pen.strokeStyle = '#ff4a36'; pen.lineWidth = 7; pen.lineCap = 'round'; pen.setLineDash([28, 24]); pen.globalAlpha = 0.6 + 0.4 * flash; pen.beginPath(); pen.moveTo(16, ARM_Y); pen.lineTo(BELT_RIGHT - 8, ARM_Y); pen.stroke(); pen.restore();
  }
  putDanger(pen, 'chef-knife', 154 + Math.sin(time * 83) * 3 * near, y + Math.sin(time * 97) * 4 * near * (chef.down ? 0 : 1), chef.down ? 0 : -0.012 + 0.012 * Math.sin(time * 31), 1, 1, { size: 1 });
}
