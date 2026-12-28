// The title is the game: the cat has its arm through a snapper's jaws and a paw on the O of YOINK. Pressing the key
// lets go, the arm snaps home with the letter, and that was the player's first yoink.
import { RUN_SECONDS } from './last-10-seconds-pay-double.js';
import { BIG, PAW_HOME, beltX } from './sushi-bar.js';
import { BELT_LEFT, BELT_RIGHT, COUNTER_Y, NIGHTS, drawBelts, drawCounter, drawRoom } from './the-night-bar.js';
import { armLine, drawArm, drawPaw } from './the-arm.js';
import { CAT_AT, CAT_SIZE, MOUTH_AT, drawRiders } from './play-screen.js';
import { FEELINGS, drawCat } from './cat.js';
import { frameOf, newSheet, pictureOf, put, shine, walk } from './neon-ink.js';
import { commas, say } from './labels.js';
import { write } from './lettering.js';

/** Seconds from the key to the first moment of play. */
export const START_SECONDS = 0.62;
const O_AT = [340, 228];
const SLOT = [352, 164];
const REACH_LINE = [[930, 830], [904, 700], [858, 606], [782, 552], [676, 520], [566, 488], [482, 420], [426, 336]];
const LETTERS = [['y', 166, 172, -0.07], ['i', 530, 170, 0.05], ['n', 686, 164, -0.03], ['k', 872, 170, 0.05], ['bang', 1010, 162, 0.13]];
const SNAPPER_AT = [652, 492];

const ease = (t) => t * t * (3 - 2 * t);
const clamp = (t) => Math.min(1, Math.max(0, t));

const blues = new Map();
/** The same picture in nothing but the blue of the night: here it is only background. */
function putInBlue(pen, name, x, y, size) {
  if (!blues.has(name)) {
    const image = pictureOf(name); const sheet = newSheet(image.width, image.height); const brush = sheet.getContext('2d'); brush.drawImage(image, 0, 0);
    brush.globalCompositeOperation = 'color'; brush.fillStyle = '#2a3cff'; brush.fillRect(0, 0, sheet.width, sheet.height); brush.globalCompositeOperation = 'destination-in'; brush.drawImage(image, 0, 0); blues.set(name, sheet);
  }
  const [left, top, width, height] = frameOf(name); pen.drawImage(blues.get(name), x + left * size, y + top * size, width * size, height * size);
}

/** Out of the light, the belts keep running with what there is to steal. */
function drawFarSushi(pen, belts, left) {
  pen.save(); pen.beginPath(); pen.rect(BELT_LEFT, 0, BELT_RIGHT - BELT_LEFT, COUNTER_Y); pen.clip(); pen.globalAlpha = 0.42 * left;
  for (let belt = 0; belt < belts.length; belt += 1) for (let index = 0; index < 4; index += 1) {
    const y = ((belts[belt].moved + index * 250 + belt * 97) % 1000 + 1000) % 1000 - 100;
    putInBlue(pen, 'plate', beltX(belt), y, 0.84 * BIG); putInBlue(pen, ['sushi-egg', 'sushi-roll', 'sushi-corn'][(index + belt) % 3], beltX(belt), y - 3, 0.88 * BIG);
  }
  pen.restore();
}

/** `gone` is how long ago the key went down; below zero the title is waiting. */
export function drawTitle(pen, { time, gone = -1, best = 0, belts, run, sound = true }) {
  const night = NIGHTS[0]; const go = clamp(gone / START_SECONDS); const left = gone > 0 ? 1 - ease(clamp(gone / 0.5)) : 1; const waiting = gone < 0;
  drawRoom(pen, night);
  drawBelts(pen, belts, night, { dim: 0.6 * left });
  if (run && go > 0) { pen.save(); pen.globalAlpha = go; drawRiders(pen, run, { time }); pen.restore(); } // the run that is about to begin
  if (left > 0) { drawFarSushi(pen, belts, left); shine(pen, 250, 620, 470, 'rgba(5,2,34,0.9)', left, 0.5, 'source-over'); }
  if (left > 0) { // the sign of the house
    pen.save(); pen.globalAlpha = left; pen.translate(1172, 98 - (1 - left) * 260); pen.rotate(0.04 * Math.sin(time * 1.3) + 0.04); put(pen, 'bar-no-cats', 0, 0, 0, 0.84);
    shine(pen, 0, 118, 110, 'rgba(255,60,200,0.55)', 1, 0.42); write(pen, 'NO CATS', 0, 100, 34, '#ff4fd0', { align: 0.5, weight: 0.24 }); write(pen, 'NO CATS', 0, 100, 34, '#ffe3f8', { align: 0.5, weight: 0.1 }); pen.restore();
  }
  const tremble = waiting ? 1 : 0;
  // where the O belongs
  if (left > 0) {
    pen.save(); pen.globalAlpha = 0.9 * left; pen.setLineDash([24, 20]); pen.lineDashOffset = -time * 16; pen.lineWidth = 8; pen.lineCap = 'round'; pen.strokeStyle = '#a9c0ff'; pen.beginPath(); pen.ellipse(SLOT[0], SLOT[1], 96, 112, 0, 0, Math.PI * 2); pen.stroke(); pen.restore();
  }
  for (let index = 0; index < LETTERS.length; index += 1) {
    const [name, x, y, turn] = LETTERS[index]; const late = Math.max(0, gone - 0.05 * index); const fall = 2600 * late * late - 260 * late; const hang = waiting ? Math.sin(time * 1.7 + index * 1.1) * 3 : 0;
    if (y + fall > 1000) continue;
    shine(pen, x, y + fall, 190, 'rgba(255,150,20,0.42)');
    put(pen, `letter-${name}`, x, y + hang + fall, turn + late * (index % 2 ? 2.4 : -2.2), 1.02);
  }
  // the snapper comes up behind the cat's cheek
  const bites = gone > 0.16; const sink = Math.max(0, gone - 0.3); const [sx, sy] = [SNAPPER_AT[0] + Math.sin(time * 47) * 2.4 * tremble, SNAPPER_AT[1] + sink * sink * 2600]; const push = Math.sin(time * 3.1) * 0.012;
  const snap = bites ? 1 - clamp((gone - 0.16) / 0.16) : 0; const big = 0.87;
  if (sy < 1100) { shine(pen, sx, sy, 300, 'rgba(255,50,20,0.6)'); put(pen, bites ? (gone > 0.34 ? 'snapper-sulks' : 'snapper-0') : 'snapper-3', sx, sy, 0.03, big * (1 + push + snap * 0.14), big * (1 - push - snap * 0.12)); }
  const mood = waiting ? 'alarmed' : gone < 0.24 ? 'terror' : 'full';
  const glance = waiting ? Math.sin(time * 0.9) : -1; const look = glance > 0.55 ? [-0.98, -0.62] : [-0.95, 0.12];
  drawCat(pen, CAT_AT[0], CAT_AT[1], CAT_SIZE, { ...FEELINGS[mood], look, dryLeft: true }, time, { tilt: -0.05 + Math.sin(time * 34) * 0.004 * tremble, tall: waiting ? 1 + Math.sin(time * 2.4) * 0.008 : 1 - 0.09 * Math.sin(Math.PI * clamp((gone - 0.22) / 0.3)), wide: waiting ? 1 : 1 + 0.07 * Math.sin(Math.PI * clamp((gone - 0.22) / 0.3)) });
  // the arm, through the teeth
  const strain = REACH_LINE.map(([x, y], index) => [x + Math.sin(time * 31 + index) * 1.2 * tremble, y + Math.cos(time * 27 + index * 2) * 1.6 * tremble]);
  let line = walk(strain, 4); const pulled = ease(clamp(gone / 0.22));
  if (pulled > 0) line = line.slice(0, Math.max(60, Math.round(line.length * (1 - pulled * 0.72))));
  if (gone > 0.22) line = armLine(PAW_HOME + 60 * (1 - clamp((gone - 0.22) / 0.2)));
  drawArm(pen, line);
  const [px, py] = line[line.length - 1];
  if (pulled < 1) {
    const swallow = clamp((gone - 0.12) / 0.12); const grow = 1 - 0.75 * swallow; const drift = waiting ? Math.sin(time * 2) * 2 : 0;
    const ox = waiting ? O_AT[0] : px - 60 + (MOUTH_AT[0] - px + 60) * swallow; const oy = waiting ? O_AT[1] + drift : py - 60 + (MOUTH_AT[1] - py + 60) * swallow;
    shine(pen, ox, oy, 230, 'rgba(255,190,60,0.5)'); put(pen, 'letter-o', ox, oy, -0.25 + gone * (waiting ? 0 : 5), 0.98 * grow);
  }
  if (waiting) put(pen, 'cat-paw-up', px - 2, py - 6, Math.sin(time * 29) * 0.02, 1.1); else drawPaw(pen, line, { size: 1.05, grab: 1 });
  if (sy < 1100 && !bites) put(pen, 'snapper-teeth-3', sx, sy, 0.03, big * (1 + push), big * (1 - push));
  drawCounter(pen, night, { prices: 1 - left });
  put(pen, 'cat-grip', 1188, 742, 0, 0.92);
  if (left > 0) {
    const slide = (1 - left) * -500; const press = waiting ? Math.max(0, Math.sin(time * 4)) * 5 : 9;
    say(pen, 'HOLD TO REACH.', 56 + slide, 518, 42, '#ffffff', { weight: 0.21 }); say(pen, 'LET GO TO YOINK!', 56 + slide, 580, 42, '#ffd84a', { weight: 0.21 });
    shine(pen, 174 + slide, 684, 180, 'rgba(255,170,30,0.4)', 1, 0.5); put(pen, 'key', 174 + slide, 680 + press, 0, 0.98); say(pen, 'SPACE', 174 + slide, 662 + press, 36, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
    say(pen, `${RUN_SECONDS} SECONDS`, 332 + slide, best ? 648 : 667, 30, '#d5dcff', { weight: 0.2 }); if (best) say(pen, `BEST ${commas(best)}`, 332 + slide, 692, 26, '#ffd84a', { weight: 0.2 });
    if (!sound) say(pen, 'SOUND OFF: M', 1050, 770, 18, '#8f9be0');
  }
  return go;
}
