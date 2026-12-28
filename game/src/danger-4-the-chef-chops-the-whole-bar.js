// A long knife goes up over all five belts at once. Whoever still has an arm out there loses the lot.
import { ARM_Y, PAW_HOME } from './sushi-bar.js';
import { armIsOut } from './longer-arm-bigger-haul-bigger-risk.js';
import { SPEEDS } from './5-speeds-each-adds-a-danger.js';
import { put } from './pictures.js';
import { gradient, shine } from './ink.js';
import { shout } from './labels.js';

export const CHEF_WARNS = 1.25;
const CHEF_RESTS = 0.45;

export function stepChef(run, dt, strike) {
  const every = SPEEDS[run.speed].chef;
  if (!run.chef) {
    if (!every) return;
    run.nextChef -= dt;
    if (run.nextChef <= 0) { run.chef = { warn: 0, down: 0 }; run.nextChef = every - CHEF_WARNS - CHEF_RESTS; run.events.push({ type: 'chef-warns' }); }
    return;
  }
  const { chef } = run;
  if (chef.warn < CHEF_WARNS) {
    chef.warn += dt;
    if (chef.warn >= CHEF_WARNS) {
      run.events.push({ type: 'chop' });
      const out = armIsOut(run.arm) && run.arm.paw < PAW_HOME - 46;
      strike(run, 'chef', out ? (run.arm.paw + PAW_HOME) / 2 : 400, out, run.arm.lastAway);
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
  put(pen, 'chef', 92 + rage, 668 + (1 - up) * 320 - (chef.down ? 0 : near * 12), chef.down ? 0.1 : -0.05 + 0.03 * Math.sin(time * 9), 0.84, 0.84 * (chef.down && chef.down < 0.12 ? 0.86 : 1));
}

export function drawChef(pen, chef, time) {
  const near = Math.min(1, chef.warn / CHEF_WARNS); const y = bladeY(chef); const flash = 0.5 + 0.5 * Math.sin(time * (18 + 26 * near));
  if (!chef.down) {
    pen.save(); pen.globalCompositeOperation = 'lighter';
    pen.fillStyle = gradient(pen, 0, ARM_Y - 70, 0, ARM_Y + 70, 'rgba(255,20,20,0)', `rgba(255,30,24,${(0.2 + 0.4 * flash) * near})`, 'rgba(255,20,20,0)'); pen.fillRect(0, ARM_Y - 70, 756, 140);
    pen.restore();
    pen.save(); pen.strokeStyle = '#ff4a36'; pen.lineWidth = 7; pen.lineCap = 'round'; pen.setLineDash([28, 24]); pen.globalAlpha = 0.6 + 0.4 * flash; pen.beginPath(); pen.moveTo(16, ARM_Y); pen.lineTo(748, ARM_Y); pen.stroke(); pen.restore();
  }
  put(pen, 'chef-knife', 118 + Math.sin(time * 83) * 3 * near, y + Math.sin(time * 97) * 4 * near * (chef.down ? 0 : 1), chef.down ? 0 : -0.012 + 0.012 * Math.sin(time * 31), 1);
  if (!chef.down) shout(pen, 'HIDE!', 440, ARM_Y + 188, 96, { face: '#ffffff', side: '#e01230', grow: 1 + 0.07 * flash, turn: -0.04 });
}
