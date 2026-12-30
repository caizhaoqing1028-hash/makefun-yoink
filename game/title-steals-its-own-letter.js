// The title is the game: the cat has its long arm right across Mama's open mouth and a paw on the O of YOINK. Pressing
// the key lets go, the arm snaps home with the letter, she bites on nothing, and that was the player's first yoink.
import { RUN_SECONDS } from './last-10-seconds-pay-double.js';
import { BELT_LEFT, BELT_RIGHT, BIG, PAW_HOME, beltX } from './sushi-bar.js';
import { COUNTER_Y, PLACES, drawBelts, drawCounter, drawTower } from './8-floors-from-sushi-bar-to-golden-vault.js';
import { armLine, drawArm, drawPaw } from './the-arm.js';
import { CAT_AT, CAT_SIZE, GRIP_AT, GRIP_SIZE, MOUTH_AT, drawRiders, lightTheWall } from './play-screen.js';
import { FEELINGS, drawCat } from './cat.js';
import { frameOf, newSheet, pictureOf, put, putDanger, putSign, shine, walk } from './neon-ink.js';
import { measure, say } from './labels.js';
import { write } from './lettering.js';
import { hatFor } from './ranks.js';
import { drawPoster } from './wanted-poster.js';
import { drawMouth, drawTeeth } from './danger-7-mama.js';
import { FLOORS, LEVELS } from './5-levels-each-faster-new-dangers.js';
import { TOYS } from './6-power-ups-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';

/** Seconds from the key to the first moment of play. */
export const START_SECONDS = 0.62;
const O_AT = [346, 216];
/** On the title the cat sits closer; it moves to its place at the bar as the first run begins. */
const CLOSE = { cat: [1066, 534], size: 0.885, grip: [1222, 742], gripSize: 0.8 };
const REACH_LINE = [[1006, 830], [984, 722], [936, 652], [850, 608], [740, 588], [600, 582], [462, 568], [374, 524], [332, 452], [328, 372]];
/** What there is to find, counted and written on the front of the counter. Belts that turn are a nuisance, not a danger. */
const BITES = new Set(Object.values(FLOORS).map((floor) => floor.brings).filter((what) => what !== 'turns'));
const IN_THE_HOUSE = [[RUN_SECONDS, 'SECONDS'], [LEVELS.length, 'LEVELS, EACH FASTER'], [BITES.size, 'HAZARDS'], [Object.keys(TOYS).length, 'POWER-UPS']];
/** The whole rule, one step under the other: where, what, how big. */
const RULE = [[324, 'HOLD TO', 36, '#ffffff'], [367, 'STEAL', 36, '#ffffff'], [410, 'SUSHI', 36, '#ffffff'], [464, 'LET GO', 44, '#ffd84a'], [516, 'BEFORE', 44, '#ffd84a'], [570, 'MAMA BITES!', 40, '#ff765a']];
const LETTERS = [['y', 166, 172, -0.07], ['i', 530, 170, 0.05], ['n', 686, 164, -0.03], ['k', 872, 170, 0.05], ['bang', 1010, 162, 0.13]];
/** Mama fills the room between the sign and the counter; the arm crosses the dark between her two rows of teeth. */
const MAMA_AT = [592, 474]; const MAMA_SIZE = 0.74; const BITE_AT = 0.17;

const ease = (t) => t * t * (3 - 2 * t);
const clamp = (t) => Math.min(1, Math.max(0, t));

const blues = new Map();
/** The same picture out of focus and in nothing but the blue of the night: here it is only background. */
function putInBlue(pen, name, x, y, size) {
  if (!blues.has(name)) {
    const image = pictureOf(name); const sheet = newSheet(image.width, image.height); const brush = sheet.getContext('2d'); brush.filter = `blur(${image.width * 0.022}px)`; brush.drawImage(image, 0, 0); const soft = newSheet(image.width, image.height); soft.getContext('2d').drawImage(sheet, 0, 0); brush.filter = 'none';
    brush.globalCompositeOperation = 'color'; brush.fillStyle = '#2a3cff'; brush.fillRect(0, 0, sheet.width, sheet.height); brush.globalCompositeOperation = 'destination-in'; brush.drawImage(soft, 0, 0); blues.set(name, sheet);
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

/** Where the letter comes off the sign the light snaps: short strokes round its upper edge, never the same twice. */
function drawSnap(pen, x, y, time) {
  const beat = Math.floor(time * 11); const shaky = (index) => Math.abs(Math.sin(beat * 12.9898 + index * 78.233) * 43758.5453) % 1; pen.save(); pen.translate(x, y); pen.lineCap = 'round';
  for (const [index, way] of [-2.16, -1.83, -1.5, -1.17].entries()) {
    const from = 141 + 5 * shaky(index); const to = from + 24 + 18 * shaky(index + 9); const [c, s] = [Math.cos(way), Math.sin(way)];
    for (const [paint, wide] of [['rgba(255,20,180,0.45)', 24], ['#ff4fd0', 15], ['#ffffff', 8]]) { pen.strokeStyle = paint; pen.lineWidth = wide; pen.beginPath(); pen.moveTo(c * from, s * from); pen.lineTo(c * to, s * to); pen.stroke(); }
  }
  pen.restore();
}

/** `gone` is how long ago the key went down; below zero the title is waiting. */
export function drawTitle(pen, { time, gone = -1, best = 0, belts, run, sound = true }) {
  const place = PLACES.bar; const go = clamp(gone / START_SECONDS); const left = gone > 0 ? 1 - ease(clamp(gone / 0.5)) : 1; const waiting = gone < 0;
  drawTower(pen, place, { belts, time, since: 0, dim: 0.6 * left + place.dark * (1 - left), arrows: 1 - left });
  if (run && go > 0) { pen.save(); pen.globalAlpha = go; drawRiders(pen, run, { time }); pen.restore(); } // the run that is about to begin
  if (left > 0) { drawFarSushi(pen, belts, left); shine(pen, 250, 590, 500, 'rgba(5,2,34,0.94)', left, 0.56, 'source-over'); }
  const seat = ease(clamp(gone / 0.42)); const between = (from, to) => from + (to - from) * seat;
  lightTheWall(pen, between(1100, CAT_AT[0]), between(540, CAT_AT[1]), between(430, 370), between(1, 0.8)); // the sign itself stays in the dark
  if (left > 0 && best) { pen.save(); pen.globalAlpha = left; drawPoster(pen, best, 1166, 20 - (1 - left) * 330, time); pen.restore(); }
  if (left > 0 && !best) { // the sign of the house
    pen.save(); pen.globalAlpha = left; pen.translate(1168, 94 - (1 - left) * 290); pen.rotate(0.04 * Math.sin(time * 1.3) + 0.04); put(pen, 'bar-no-cats', 0, 0, 0, 0.8);
    shine(pen, 0, 112, 110, 'rgba(255,60,200,0.55)', 1, 0.42); write(pen, 'NO CATS', 0, 94, 33, '#ff4fd0', { align: 0.5, weight: 0.24 }); write(pen, 'NO CATS', 0, 94, 33, '#ffe3f8', { align: 0.5, weight: 0.1 }); pen.restore();
  }
  const tremble = waiting ? 1 : 0;
  const sink = Math.max(0, gone - 0.27); const [mx, my, turn] = [MAMA_AT[0] + Math.sin(time * 47) * 2 * tremble, MAMA_AT[1] + sink * sink * 5200, 0.01 + Math.sin(time * 31) * 0.004 * tremble];
  const shut = -0.14 + 1.14 * clamp((gone - BITE_AT) / 0.05);
  if (my < 1100) { shine(pen, mx, my, 440, 'rgba(255,50,20,0.75)'); putDanger(pen, 'mama-awake', mx, my, turn, MAMA_SIZE, MAMA_SIZE, { size: 0.5 }); drawMouth(pen, mx, my, shut, turn, MAMA_SIZE, MAMA_SIZE, '#c0170f'); }
  for (let index = 0; index < LETTERS.length; index += 1) {
    const [name, x, y, turn] = LETTERS[index]; const late = Math.max(0, gone - 0.05 * index); const fall = 2600 * late * late - 260 * late; const hang = waiting ? Math.sin(time * 1.7 + index * 1.1) * 3 : 0;
    if (y + fall > 1000) continue;
    shine(pen, x, y + fall, 210, 'rgba(255,30,190,0.4)');
    putSign(pen, `letter-${name}`, x, y + hang + fall, turn + late * (index % 2 ? 2.4 : -2.2), 1.02); // all but the O, which is only sushi
  }
  const mood = waiting ? 'alarmed' : gone < 0.24 ? 'terror' : 'full';
  const glance = waiting ? Math.sin(time * 0.9) : -1; const look = glance > 0.55 ? [-0.98, -0.62] : [-0.95, 0.12];
  drawCat(pen, between(CLOSE.cat[0], CAT_AT[0]), between(CLOSE.cat[1], CAT_AT[1]), between(CLOSE.size, CAT_SIZE), { ...FEELINGS[mood], look, dry: true }, time, { hat: hatFor(best), air: 900 * clamp(gone / 0.3) ** 2, flip: 5 * clamp(gone / 0.3) ** 2, tilt: -0.05 + Math.sin(time * 34) * 0.004 * tremble, tall: waiting ? 1 + Math.sin(time * 2.4) * 0.008 : 1 - 0.09 * Math.sin(Math.PI * clamp((gone - 0.22) / 0.3)), wide: waiting ? 1 : 1 + 0.07 * Math.sin(Math.PI * clamp((gone - 0.22) / 0.3)) });
  // the arm, between the teeth
  const strain = REACH_LINE.map(([x, y], index) => [x + Math.sin(time * 31 + index) * 1.2 * tremble, y + Math.cos(time * 27 + index * 2) * 1.6 * tremble]);
  let line = walk(strain, 4); const pulled = ease(clamp(gone / 0.22));
  if (pulled > 0) line = line.slice(0, Math.max(60, Math.round(line.length * (1 - pulled * 0.72))));
  if (gone > 0.22) line = armLine(PAW_HOME + 60 * (1 - clamp((gone - 0.22) / 0.2)));
  drawArm(pen, line);
  const [px, py] = line[line.length - 1];
  if (pulled < 1) {
    const swallow = clamp((gone - 0.12) / 0.12); const grow = 1 - 0.75 * swallow; const drift = waiting ? Math.sin(time * 2) * 2 : 0;
    const ox = waiting ? O_AT[0] : px - 60 + (MOUTH_AT[0] - px + 60) * swallow; const oy = waiting ? O_AT[1] + drift : py - 60 + (MOUTH_AT[1] - py + 60) * swallow;
    shine(pen, ox, oy, 230, 'rgba(255,190,60,0.5)'); (waiting ? putSign : put)(pen, 'letter-o', ox, oy, 0.1 + gone * (waiting ? 0 : 5), 1.04 * grow);
  }
  if (waiting) drawSnap(pen, O_AT[0], O_AT[1], time);
  if (waiting) put(pen, 'cat-paw-up', px - 2, py - 6, Math.sin(time * 29) * 0.02, 1.1); else drawPaw(pen, line, { size: 1.05, grab: 1 });
  if (my < 1100) drawTeeth(pen, mx, my, shut, turn, MAMA_SIZE);
  drawCounter(pen, place);
  put(pen, 'cat-grip', between(CLOSE.grip[0], GRIP_AT[0]), between(CLOSE.grip[1], GRIP_AT[1]), 0, between(CLOSE.gripSize, GRIP_SIZE));
  if (left > 0) {
    const slide = (1 - left) * -500; const press = waiting ? Math.max(0, Math.sin(time * 4)) * 5 : 9; const keyX = 226 + slide;
    let at = 0; pen.save(); pen.translate(36 + slide * 2.6, 755); pen.scale(0.82, 1); // high and narrow letters: it is a long line
    for (const [count, what] of IN_THE_HOUSE) { say(pen, `${count}`, at, 0, 33, '#ffd84a', { weight: 0.24 }); at += measure(`${count}`, 33, 0.24) + 12; say(pen, what, at, 0, 33, '#ffffff', { weight: 0.22 }); at += measure(what, 33, 0.22) + 34; }
    pen.restore();
    shine(pen, keyX, 682, 250, 'rgba(255,170,30,0.45)', 1, 0.5); putSign(pen, 'key', keyX, 675 + press, 0, 1.46, 0.92); say(pen, 'PRESS SPACE', keyX, 656 + press, 37, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
    shine(pen, 120 + slide, 470, 250, 'rgba(6,2,38,0.9)', left, 0.8, 'source-over'); for (const [y, words, size, color] of RULE) say(pen, words, 36 + slide, y, size, color, { weight: 0.23 });
    if (!sound) say(pen, 'SOUND OFF: M', 1168, best ? 306 : 160, 18, '#aeb8f4', { align: 0.5 });
  }
  return go;
}
