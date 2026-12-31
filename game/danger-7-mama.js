// Behind the belts of this floor Mama Snapper is asleep, with her curlers in. Every piece that is taken makes a noise, and
// her eyes open a little more: greed itself is what wakes her. Then it takes three beats, and whoever still has an arm out
// there is breakfast. She has a good look round, and if there is nobody she nods off again.
import { howOften } from './5-levels-each-faster-new-dangers.js';
import { ARM_Y, PAW_HOME } from './sushi-bar.js';
import { armCrosses } from './longer-arm-bigger-haul-bigger-risk.js';
import { goldenSeconds } from './a-close-call-doubles-the-haul.js';
import { CLEAR_SECONDS, GOLD_ROWS } from './a-row-of-gold-teeth-right-behind.js';
import { put, putDanger, putDark, shine } from './neon-ink.js';
import { say } from './labels.js';

const BEATS = 3;
/** The way home of a full arm comes on top of the three beats. */
const WAY_HOME = 0.3;
const STARES = 0.95;
/** So many pieces are forgotten in a second in which no arm is out. */
const FORGETS = 0.6;
/** An arm this short is out of her sight. */
export const OUT_OF_SIGHT = 58;
const BREATH = 2.3;

/** Seconds until her eyes are wide open: 0 while they are, Infinity while she sleeps. */
export const wakesIn = (run) => (!run.mama ? Infinity : run.mama.stares > 0 ? 0 : run.mama.wakes);

/** Something else has scared the cat off, or frozen the bar: she turns over and sleeps on. */
export function mamaSleeps(run) { const { mama } = run; if (mama && mama.stares <= 0) { mama.noise = 0; mama.wakes = Infinity; } }

/** `pieces` is how many have just been taken. */
export function stepMama(run, dt, strike, pieces) {
  const enough = howOften(run, 'mama'); if (!enough) { run.mama = null; return; }
  const mama = (run.mama ??= { noise: 0, enough, wakes: Infinity, takes: 1, stares: 0, fooled: false, breath: 0, sleptAt: -9 }); mama.enough = enough;
  if (mama.stares > 0) {
    mama.stares -= dt; if (!mama.fooled && armCrosses(run.arm, PAW_HOME - OUT_OF_SIGHT)) { mama.fooled = !strike(run, 'mama', (run.arm.paw + PAW_HOME) / 2, true); return; } // fooled: she has a mouth full of bubble
    if (mama.stares <= 0) { mama.breath = 0; mama.sleptAt = run.moved; run.events.push({ type: 'mama-sleeps' }); }
    return;
  }
  if (mama.wakes < Infinity) {
    mama.wakes -= dt; if (mama.wakes > 0) return;
    mama.wakes = Infinity; mama.noise = 0; mama.stares = STARES; run.events.push({ type: 'mama-sees' });
    const out = armCrosses(run.arm, PAW_HOME - OUT_OF_SIGHT); mama.fooled = !strike(run, 'mama', out ? (run.arm.paw + PAW_HOME) / 2 : 440, out) && out;
    return;
  }
  const before = mama.breath; mama.breath += dt; if (Math.floor(before / BREATH + 0.5) !== Math.floor(mama.breath / BREATH + 0.5) && mama.noise < enough * 0.6) run.events.push({ type: 'snore' });
  if (run.row) return; // gold makes no noise
  if (!pieces) { if (run.arm.phase === 'home') mama.noise = Math.max(0, mama.noise - FORGETS * dt); return; }
  mama.noise += pieces; if (mama.noise < enough) { run.events.push({ type: 'mama-hears', part: mama.noise / enough }); return; }
  const takes = BEATS * goldenSeconds(run) + WAY_HOME;
  if ((GOLD_ROWS[run.rows] ?? 0) - run.clock < takes + STARES + CLEAR_SECONDS) { mama.noise = enough - 1; return; } // she never comes between the cat and the gold
  mama.wakes = mama.takes = takes; run.events.push({ type: 'mama-stirs', takes });
}

// ---- how she looks

const MIDDLE = 440;
/** Her mouth is this far below her middle: when she wakes she comes up until it is level with the arm. */
const MOUTH_LOW = 147; const AWAKE_Y = ARM_Y - MOUTH_LOW; const ASLEEP_Y = 436;
const EYES = [-162, 162]; const EYE_HIGH = 116;
const ease = (part) => { const at = Math.max(0, Math.min(1, part)); return at * at * (3 - 2 * at); };
const stirs = (mama) => (mama.wakes < Infinity ? 1 - mama.wakes / mama.takes : 0);
const heightOf = (mama, time) => ASLEEP_Y + Math.sin(((mama.breath / BREATH) * 2 - 0.5) * Math.PI) * 7 * (1 - stirs(mama)) - 112 * ease(stirs(mama) * 1.5) + (stirs(mama) ? Math.sin(time * 47) * 3 * stirs(mama) : 0);

/** Her face comes out of the dark while she wakes, 0 to 1. The belts in front of it get out of the way of the light. */
export const faceOf = (mama) => ease(stirs(mama) * 2.2);
/** Reared up and drawn back to strike, with her jaws wide apart: all of her is in the picture, and there is air between her and whatever is yours. */
const opens = (mama) => ease(stirs(mama) * 2.1);
const growOf = (mama) => [0.85 - 0.15 * opens(mama), 0.96 - 0.26 * opens(mama)];
const faceAt = (mama, time) => heightOf(mama, time) - 14 + 12 * opens(mama);

/** Before she bites her jaws go this much wider still than in her portrait, and the lower one goes further: room for the arm, for all that is on it, and for the price of it. */
const GAPE = 0.6; const DROP = 1.35; const JAW = 118; const LIPS = [292, 168];
/** Her lips and the dark behind them, `shut` from 0 (as in the portrait) to 1. Below 0 she opens even wider. */
export function drawMouth(pen, x, y, shut, turn, wide, tall = wide) {
  const way = JAW * shut; if (Math.abs(way) < 2) return; pen.save(); pen.translate(x, y); pen.rotate(turn); pen.scale(wide, tall);
  const mouth = (up, more = 0) => pen.ellipse(0, MOUTH_LOW + up, LIPS[0] + more, LIPS[1] + more, 0, 0, Math.PI * 2);
  if (way > 0) {
    pen.beginPath(); mouth(0, 4); pen.clip();
    for (const up of [way, -way]) { pen.beginPath(); pen.rect(-330, -40, 660, 380); mouth(up); pen.fillStyle = '#5c0820'; pen.fill('evenodd'); pen.beginPath(); mouth(up); pen.strokeStyle = '#ff4a34'; pen.lineWidth = 12; pen.stroke(); }
  } else {
    const round = (up) => pen.ellipse(0, MOUTH_LOW + Math.max(0, up) * (DROP - 1) / 2, LIPS[0] + up * 0.25, LIPS[1] + (up > 0 ? up * (DROP + 1) / 2 : up), 0, 0, Math.PI * 2);
    pen.beginPath(); round(-way); pen.moveTo(LIPS[0] - 12, MOUTH_LOW); round(-12); pen.fillStyle = '#14020f'; pen.fill('evenodd');
    pen.beginPath(); round(-way); pen.strokeStyle = '#d3201c'; pen.lineWidth = 15; pen.stroke(); pen.strokeStyle = 'rgba(255,120,90,0.8)'; pen.lineWidth = 3; pen.stroke();
  }
  pen.restore();
}
/** Both rows of teeth, which go wherever the lips go. */
export function drawTeeth(pen, x, y, shut, turn, wide, tall = wide) {
  pen.save(); pen.translate(x, y); pen.rotate(turn); pen.scale(wide, tall); put(pen, 'mama-teeth-low', 0, -JAW * shut * (shut < 0 ? DROP : 1)); put(pen, 'mama-teeth-up', 0, JAW * shut); pen.restore();
}
function drawJaws(pen, x, y, shut, turn, wide, tall = wide) { drawMouth(pen, x, y, shut, turn, wide, tall); drawTeeth(pen, x, y, shut, turn, wide, tall); }

const GLOOM = 'rgba(14,0,28,0.58)';
/**
 * She lies in wait in the dark: a rim of neon, two lamps and her teeth, so that the brightest thing is the arm between them.
 * `gloom` is 1 as long as she waits. At the bite it is 0, and her whole red face lights up.
 */
export function drawHead(pen, x, y, turn, wide, tall = wide, gloom = 1) {
  if (gloom < 1) putDanger(pen, 'mama-awake', x, y, turn, wide, tall, { size: 0.5 }); if (gloom <= 0) return;
  pen.save(); pen.globalAlpha *= Math.min(1, gloom); putDanger(pen, 'mama-dark', x, y, turn, wide, tall, { size: 0.5 }); putDark(pen, 'mama-dark', x, y, turn, wide, tall, GLOOM); pen.restore();
}

/** Two lamps in the dark. `open` and `glance` (left -1, right 1) are plain; with `rage` they tilt, and above 1 she frowns. */
export function drawEyes(pen, x, y, size, open, rage, glance) {
  const [wide, high] = [104, 104 * open]; const frown = Math.min(1, Math.max(0, rage - 1));
  for (const side of EYES) {
    const way = Math.sign(side); pen.save(); pen.translate(x, y); pen.scale(size, size); pen.translate(side, 14 * (1 - open));
    shine(pen, 0, 0, 130 + 60 * open, 'rgba(255,40,20,0.9)', 0.2 + 0.4 * open); pen.rotate(-way * 0.16 * rage);
    const lids = () => { pen.beginPath(); pen.moveTo(-wide, 0); pen.quadraticCurveTo(way * 22 * frown, -high * (1.7 - 0.55 * frown), wide, 0); pen.quadraticCurveTo(0, high * 1.5, -wide, 0); pen.closePath(); };
    const light = pen.createRadialGradient(0, 0, 6, 0, 0, wide); light.addColorStop(0, '#fff2c8'); light.addColorStop(0.42, '#ffb060'); light.addColorStop(1, '#ff2a12'); lids(); pen.fillStyle = light; pen.fill();
    pen.save(); lids(); pen.clip(); pen.fillStyle = '#e01208'; pen.beginPath(); pen.arc(glance * 42, 8, 42, 0, Math.PI * 2); pen.fill(); pen.fillStyle = '#1a0210'; pen.beginPath(); pen.ellipse(glance * 46, 8, 15, 38, 0, 0, Math.PI * 2); pen.fill(); pen.fillStyle = '#ffffff'; pen.beginPath(); pen.arc(glance * 46 + 14, -8, 7, 0, Math.PI * 2); pen.fill(); pen.restore();
    lids(); pen.strokeStyle = '#2a0420'; pen.lineWidth = 9; pen.lineJoin = 'round'; pen.stroke(); pen.restore();
  }
}
const follow = (paw) => Math.max(-1, Math.min(1, (paw - MIDDLE) / 360));

function drawFace(pen, mama, time, paw) {
  const wakes = stirs(mama); const open = opens(mama); const [wide, tall] = growOf(mama); const at = faceAt(mama, time); const turn = Math.sin(time * 31) * 0.008; const shut = Math.max(1 - (1 + GAPE) * open, (0.5 + GAPE) * ease((wakes - 0.9) / 0.1) - GAPE);
  if (shut < 0.02 - GAPE) { // the light is on, and there is nobody it could be but her: at her widest, all of her, and her eyes on the paw
    putDanger(pen, 'mama-wide', MIDDLE, at, turn, wide, tall, { size: 0.5 }); for (const side of EYES) put(pen, 'mama-iris', MIDDLE + (side + follow(paw) * 26) * wide, at + (-134 + 18) * tall, turn, wide, tall);
    put(pen, 'mama-wide-teeth', MIDDLE, at, turn, wide, tall); return;
  }
  const gloom = 1 - ease(open * 2 - 1); drawHead(pen, MIDDLE, at, turn, wide, tall, gloom); // the light comes on while her jaws go apart
  if (gloom > 0) { pen.save(); pen.globalAlpha *= gloom; drawEyes(pen, MIDDLE, at - (EYE_HIGH + 14) * tall, 0.74, 0.72 + 0.1 * wakes, 1.9, follow(paw)); pen.restore(); }
  drawJaws(pen, MIDDLE, at, shut, turn, wide, tall);
}

/** Asleep: a hill in the dark, seen through the belts. When she stirs the hill turns into a face. */
export function drawMamaAsleep(pen, mama, time, paw = 160) {
  if (mama.stares > 0) return; const swell = 1 + 0.014 * Math.sin(((mama.breath / BREATH) * 2 - 0.5) * Math.PI); const y = heightOf(mama, time); const face = faceOf(mama);
  pen.save(); pen.globalAlpha = 0.8 * (1 - face); if (face < 1) put(pen, 'mama-asleep', MIDDLE, y, 0, swell, 2 - swell);
  if (face > 0) { pen.globalAlpha = face; shine(pen, MIDDLE, ARM_Y - 30, 600, 'rgba(255,44,20,0.9)', 0.35 * face); drawFace(pen, mama, time, paw); }
  pen.restore();
}

/** How far her eyes are open tells how much more she will take. They shine through the belts and follow the paw. */
export function drawMamaEyes(pen, mama, time, paw) {
  if (mama.stares > 0 || faceOf(mama) >= 1) return; pen.save(); pen.globalAlpha = 1 - faceOf(mama); const y = heightOf(mama, time) - EYE_HIGH; const wakes = stirs(mama); const open = wakes ? 0.5 + 0.5 * ease(wakes * 1.1) : 0.5 * (mama.noise / mama.enough);
  if (open > 0.03) drawEyes(pen, MIDDLE, y, 1, open, 0.4 + wakes, follow(paw));
  pen.restore(); const deep = Math.max(0, 1 - (mama.noise / mama.enough) * 1.7); if (wakes || deep <= 0) return;
  for (let letter = 0; letter < 3; letter += 1) { const part = (((mama.breath / BREATH) * 0.62 + letter / 3) % 1 + 1) % 1; pen.save(); pen.globalAlpha = deep * Math.sin(part * Math.PI); say(pen, 'Z', MIDDLE + 120 + part * 150 + Math.sin(part * 9 + letter) * 14, y + 170 - part * 250, 40 + part * 50, '#c8b8ff', { align: 0.5, weight: 0.24 }); pen.restore(); }
  const full = 0.5 + 0.5 * Math.sin(((mama.breath / BREATH) * 2 - 0.5) * Math.PI); const size = (18 + 44 * full) * (0.5 + 0.5 * deep); const [bx, by] = [MIDDLE - 34 - size * 0.5, y + 170 + size * 0.7]; // the bubble at her nose
  pen.save(); pen.globalAlpha = 0.9 * deep; const film = pen.createRadialGradient(bx - size * 0.3, by - size * 0.35, 2, bx, by, size); film.addColorStop(0, 'rgba(255,255,255,0.75)'); film.addColorStop(0.35, 'rgba(150,190,255,0.22)'); film.addColorStop(1, 'rgba(170,210,255,0.7)'); pen.fillStyle = film; pen.beginPath(); pen.arc(bx, by, size, 0, Math.PI * 2); pen.fill(); pen.strokeStyle = '#d8ecff'; pen.lineWidth = 3; pen.stroke(); pen.restore();
}

const jaws = (mama) => { const age = STARES - mama.stares; return age < 0.1 ? 1 - age / 0.1 * 0.2 : age < 0.2 ? 0.8 : Math.max(0, 0.8 - (age - 0.2) / 0.14); }; // shut on whatever was there, then wide open
function awakeAt(mama, time) { const age = STARES - mama.stares; const size = 1 + 0.22 * Math.max(0, 1 - age / 0.13) - 0.1 * ease(1 - mama.stares / 0.22); return [MIDDLE + Math.sin(time * 3) * 8, AWAKE_Y + 130 * ease(1 - mama.stares / 0.22), size]; }

/** While she wakes she comes out in front of the belts; what can still bite rides past in front of her. */
export function drawMamaLook(pen, mama, time, paw) {
  const face = faceOf(mama); if (mama.stares > 0 || !face) return; pen.save(); pen.globalAlpha = face * face; drawFace(pen, mama, time, paw); pen.restore();
}

/** Awake: all of a sudden the whole room is Mama. */
export function drawMamaAwake(pen, mama, time) {
  if (mama.stares <= 0) return; const [x, y, size] = awakeAt(mama, time);
  pen.save(); pen.beginPath(); pen.rect(0, 90, 860, 654); pen.clip(); pen.fillStyle = 'rgba(60,0,16,0.55)'; pen.fillRect(0, 90, 860, 654); shine(pen, x, ARM_Y, 620, 'rgba(255,44,20,0.95)', 0.9); drawHead(pen, x, y, Math.sin(time * 5) * 0.012, size, size, (STARES - mama.stares - 0.3) / 0.3); pen.restore();
}
/** Her teeth close in front of the arm. */
export function drawMamaTeeth(pen, mama, time) {
  if (mama.stares <= 0) return; const [x, y, size] = awakeAt(mama, time); const turn = Math.sin(time * 5) * 0.012;
  pen.save(); pen.beginPath(); pen.rect(0, 90, 860, 654); pen.clip(); drawJaws(pen, x, y, jaws(mama), turn, size); pen.restore();
}
