// A helicopter comes out of the night, and its light feels its way in from the far belt towards the cat. The arm it touches
// is caught. How far in it comes is different every time: follow it on its way back out, and the haul grows again.
import './danger-7-mama.js'; // the dangers load in the order in which they were made
import { ARM_Y, BELT_RIGHT } from './sushi-bar.js';
import { armReaches, pawIn } from './longer-arm-bigger-haul-bigger-risk.js';
import { howOften } from './5-levels-each-faster-with-a-new-danger.js';
import { GOLD_ROWS, CLEAR_SECONDS } from './a-row-of-gold-teeth-right-behind.js';
import { gradient, putDanger, shine } from './neon-ink.js';

/** One hears it coming before the lamp goes on. */
export const LIGHT_WARNS = 0.8;
const SWEEP = 3.2;
const LEAVES = 0.8;
/** Where the light waits, beyond the longest arm; and between where it turns back. The belt next to the cat stays dark. */
const OUTSIDE = 20;
const TURNS_BACK = [[190, 540], [240, 600], [300, 655]]; // on level 2, 3 and higher up
/** The first one of a night only feels along the far belt: that is how one gets to know it. */
const FIRST_TURN = [170, 260];
const LOOK_AHEAD = 1.8;

/** How far in the light will be `later` seconds from now. */
export function lightEdge(light, later = 0) {
  const part = (light.age + later - LIGHT_WARNS) / SWEEP;
  return part <= 0 || part >= 1 ? OUTSIDE : OUTSIDE + (light.reach - OUTSIDE) * Math.sin(Math.PI * part) ** 2;
}
const isLit = (light, later) => { const age = light.age + later; return age > LIGHT_WARNS && age < LIGHT_WARNS + SWEEP; };

/** Seconds until light and paw meet if the key stays down (or goes down now), or Infinity. */
export function spotsIn(run) {
  const { light, arm } = run; if (!light || light.leaving) return Infinity;
  const met = (later) => isLit(light, later) && armReaches(pawIn(arm, later), lightEdge(light, later));
  const step = 1 / 40; let later = 0; while (!met(later)) { later += step; if (later > LOOK_AHEAD) return Infinity; }
  let safe = Math.max(0, later - step); for (let half = 0; half < 5; half += 1) { const middle = (safe + later) / 2; if (met(middle)) later = middle; else safe = middle; }
  return safe;
}
/** Where on the arm's line that will be. */
export const spottedAt = (run) => [pawIn(run.arm, spotsIn(run)), ARM_Y];

/** The lamp goes out, and off they fly. */
export function lightLeaves(run) { if (run.light && !run.light.leaving) { run.light.leaving = 0.001; run.events.push({ type: 'light-gone' }); } }

export function stepSearchlight(run, dt, strike) {
  const { light } = run;
  if (!light) {
    const every = howOften(run, 'searchlight'); if (!every) return;
    run.nextLight -= dt; const quiet = (GOLD_ROWS[run.rows] ?? 0) - run.clock - CLEAR_SECONDS; // it never spoils the gold
    if (run.nextLight > 0 || run.row || quiet < LIGHT_WARNS + SWEEP) return;
    run.light = { age: 0, reach: run.random.between(...(run.lights ? TURNS_BACK[Math.min(2, run.level - 1)] : FIRST_TURN)), edge: OUTSIDE, leaving: 0 }; run.nextLight = every - LIGHT_WARNS - SWEEP; run.lights += 1; run.events.push({ type: 'light-comes' }); return;
  }
  if (light.leaving) { light.leaving += dt; if (light.leaving > LEAVES) run.light = null; return; }
  light.age += dt; light.edge = lightEdge(light);
  if (light.age >= LIGHT_WARNS + SWEEP) { lightLeaves(run); return; }
  if (run.arm.phase === 'reach' && isLit(light, 0) && armReaches(run.arm.paw, light.edge)) strike(run, 'searchlight', light.edge, true);
}

// ---- how it looks

/** Rain, in thin slanting lines, between two heights of the wall. */
export function drawRain(pen, time, left, right, color, alpha, drops = 46) {
  const wide = right - left + 130; pen.save(); pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = alpha; pen.strokeStyle = color; pen.lineWidth = 2.2; pen.lineCap = 'round'; pen.beginPath();
  for (let drop = 0; drop < drops; drop += 1) {
    const fall = time * (1250 + ((drop * 131) % 500)) + drop * 397; const y = (fall % 900) - 60; const long = 30 + ((drop * 47) % 34);
    const x = left + 110 + ((drop * 173.3 + Math.floor(fall / 900) * 91.7) % wide) - y * 0.13; pen.moveTo(x, y); pen.lineTo(x - long * 0.13, y + long);
  }
  pen.stroke(); pen.restore();
}

const SIZE = 0.82;
/** The helicopter hangs right over the edge of its light. */
function copterAt(light, time) {
  const arrives = Math.min(1, light.age / LIGHT_WARNS); const away = light.leaving; const speed = away ? -1 : (lightEdge(light, 0.02) - lightEdge(light)) / 0.02 / 650;
  return { x: light.edge - 40 - 260 * (1 - arrives) ** 2 - 1500 * away * away, y: 216 + Math.sin(time * 3.1) * 6 - 220 * away, tilt: 0.05 + speed * 0.2 + Math.sin(time * 2.3) * 0.02 };
}

export function drawSearchlight(pen, light, time) {
  const { x, y, tilt } = copterAt(light, time); const lamp = [x + 6, y + 52 * SIZE]; const starts = light.age - LIGHT_WARNS;
  const on = light.leaving ? Math.max(0, 1 - light.leaving / 0.16) : starts >= 0 ? 1 : starts > -0.26 && Math.sin(starts * 90) > 0 ? 0.4 : 0;
  if (on > 0) {
    const foot = light.edge + ((light.edge - lamp[0]) * (744 - ARM_Y)) / (ARM_Y - lamp[1]);
    const cone = () => { pen.beginPath(); pen.moveTo(lamp[0] - 16, lamp[1]); pen.lineTo(lamp[0] + 10, lamp[1]); pen.lineTo(foot, 744); pen.lineTo(foot - 760, 744); pen.closePath(); };
    pen.save(); pen.beginPath(); pen.rect(0, 100, BELT_RIGHT, 644); pen.clip(); pen.globalAlpha = on;
    pen.save(); cone(); pen.clip(); pen.fillStyle = 'rgba(120,0,20,0.35)'; pen.fillRect(0, 100, BELT_RIGHT, 644); pen.globalCompositeOperation = 'lighter';
    pen.fillStyle = gradient(pen, 0, lamp[1], 0, 744, 'rgba(255,96,60,0.8)', 'rgba(255,44,26,0.5)', 'rgba(255,24,30,0.4)'); pen.fillRect(0, 100, BELT_RIGHT, 644); drawRain(pen, time, 0, BELT_RIGHT, '#ff9a7a', 0.8 * on, 60); pen.restore();
    pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round';
    for (const [color, wide] of [['rgba(255,50,30,0.5)', 22], ['rgba(255,120,90,0.9)', 9], ['#fff0e6', 3.5]]) { pen.strokeStyle = color; pen.lineWidth = wide; pen.beginPath(); pen.moveTo(lamp[0] + 10, lamp[1]); pen.lineTo(foot, 744); pen.stroke(); }
    pen.restore(); shine(pen, lamp[0], lamp[1], 90, '#ffd0b0', on);
  } else shine(pen, 0, 300, 240, `rgba(255,40,20,${0.7 * Math.min(1, light.age / 0.2) * (light.leaving ? 0 : 1)})`);
  putDanger(pen, 'copter', x, y, tilt, -SIZE, SIZE, { size: SIZE });
  pen.save(); pen.translate(x, y); pen.rotate(tilt); pen.lineCap = 'round'; // the blades are too fast to be seen as anything but a flicker
  const [top, tail] = [-88 * SIZE, [-212 * SIZE, -40 * SIZE]]; pen.fillStyle = 'rgba(255,96,70,0.3)'; pen.beginPath(); pen.ellipse(-8, top, 172, 13, 0, 0, Math.PI * 2); pen.fill();
  const turn = Math.cos(time * 41); pen.strokeStyle = '#ff7a5a'; pen.lineWidth = 8; pen.beginPath(); pen.moveTo(-8 - 170 * turn, top); pen.lineTo(-8 + 170 * turn, top); pen.stroke();
  pen.fillStyle = 'rgba(255,96,70,0.4)'; pen.beginPath(); pen.arc(tail[0], tail[1], 25, 0, Math.PI * 2); pen.fill(); pen.save(); pen.translate(...tail); pen.rotate(time * 37); pen.lineWidth = 5; pen.beginPath(); pen.moveTo(-23, 0); pen.lineTo(23, 0); pen.stroke(); pen.restore();
  pen.restore();
}
