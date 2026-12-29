// The title is the game: the cat has its arm through a snapper's jaws and a paw on the O of YOINK. Pressing the key
// lets go, the arm snaps home with the letter, and that was the player's first yoink.
import { RUN_SECONDS } from './last-10-seconds-pay-double.js';
import { BELT_LEFT, BELT_RIGHT, BIG, PAW_HOME, beltX } from './sushi-bar.js';
import { COUNTER_Y, PLACES, drawBelts, drawCounter, drawTower } from './8-floors-from-sushi-bar-to-golden-vault.js';
import { armLine, drawArm, drawPaw } from './the-arm.js';
import { CAT_AT, CAT_SIZE, GRIP_AT, GRIP_SIZE, MOUTH_AT, drawRiders, lightTheWall } from './play-screen.js';
import { FEELINGS, drawCat } from './cat.js';
import { frameOf, newSheet, pictureOf, put, putDanger, putSign, shine, walk } from './neon-ink.js';
import { commas, measure, say } from './labels.js';
import { drawClock } from './hud-score-clock-level-lives.js';
import { write } from './lettering.js';
import { hatFor } from './ranks.js';
import { FLOORS } from './5-levels-each-faster-with-a-new-danger.js';
import { TOYS } from './6-toys-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';

/** Seconds from the key to the first moment of play. */
export const START_SECONDS = 0.62;
const O_AT = [346, 214];
/** On the title the cat sits closer; it moves to its place at the bar as the first run begins. */
const CLOSE = { cat: [1082, 536], size: 0.81, grip: [1222, 742], gripSize: 0.8 };
const REACH_LINE = [[1006, 830], [984, 712], [938, 628], [852, 576], [722, 536], [596, 492], [496, 420], [430, 326]];
/** What there is to find, counted and written on the front of the counter. Belts that turn are a nuisance, not a danger. */
const BITES = new Set(Object.values(FLOORS).map((floor) => floor.brings).filter((what) => what !== 'turns'));
const IN_THE_HOUSE = [[1, 'KEY'], [Object.keys(FLOORS).length, 'FLOORS'], [BITES.size, 'DANGERS'], [Object.keys(TOYS).length, 'TOYS']];
const LETTERS = [['y', 166, 172, -0.07], ['i', 530, 170, 0.05], ['n', 686, 164, -0.03], ['k', 872, 170, 0.05], ['bang', 1010, 162, 0.13]];
const SNAPPER_AT = [716, 506];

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

/** `gone` is how long ago the key went down; below zero the title is waiting. */
export function drawTitle(pen, { time, gone = -1, best = 0, belts, run, sound = true }) {
  const place = PLACES.bar; const go = clamp(gone / START_SECONDS); const left = gone > 0 ? 1 - ease(clamp(gone / 0.5)) : 1; const waiting = gone < 0;
  drawTower(pen, place, { belts, time, since: 0, dim: 0.6 * left + place.dark * (1 - left), arrows: 1 - left });
  if (run && go > 0) { pen.save(); pen.globalAlpha = go; drawRiders(pen, run, { time }); pen.restore(); } // the run that is about to begin
  if (left > 0) { drawFarSushi(pen, belts, left); shine(pen, 250, 590, 500, 'rgba(5,2,34,0.94)', left, 0.56, 'source-over'); }
  const seat = ease(clamp(gone / 0.42)); const between = (from, to) => from + (to - from) * seat;
  lightTheWall(pen, between(1100, CAT_AT[0]), between(540, CAT_AT[1]), between(430, 370), between(1, 0.8)); // the sign itself stays in the dark
  if (left > 0) { // the sign of the house
    pen.save(); pen.globalAlpha = left; pen.translate(1172, 98 - (1 - left) * 260); pen.rotate(0.04 * Math.sin(time * 1.3) + 0.04); put(pen, 'bar-no-cats', 0, 0, 0, 0.84);
    shine(pen, 0, 118, 110, 'rgba(255,60,200,0.55)', 1, 0.42); write(pen, 'NO CATS', 0, 100, 34, '#ff4fd0', { align: 0.5, weight: 0.24 }); write(pen, 'NO CATS', 0, 100, 34, '#ffe3f8', { align: 0.5, weight: 0.1 }); pen.restore();
  }
  const tremble = waiting ? 1 : 0;
  for (let index = 0; index < LETTERS.length; index += 1) {
    const [name, x, y, turn] = LETTERS[index]; const late = Math.max(0, gone - 0.05 * index); const fall = 2600 * late * late - 260 * late; const hang = waiting ? Math.sin(time * 1.7 + index * 1.1) * 3 : 0;
    if (y + fall > 1000) continue;
    shine(pen, x, y + fall, 210, 'rgba(255,30,190,0.4)');
    putSign(pen, `letter-${name}`, x, y + hang + fall, turn + late * (index % 2 ? 2.4 : -2.2), 1.02); // all but the O, which is only sushi
  }
  // the snapper comes up behind the cat's cheek
  const bites = gone > 0.16; const sink = Math.max(0, gone - 0.3); const [sx, sy] = [SNAPPER_AT[0] + Math.sin(time * 47) * 2.4 * tremble, SNAPPER_AT[1] + sink * sink * 2600]; const push = Math.sin(time * 3.1) * 0.012;
  const snap = bites ? 1 - clamp((gone - 0.16) / 0.16) : 0; const big = 1.02;
  if (sy < 1100) { shine(pen, sx, sy, 300, 'rgba(255,50,20,0.6)'); putDanger(pen, bites ? (gone > 0.34 ? 'snapper-sulks' : 'snapper-0') : 'snapper-3', sx, sy, 0.03, big * (1 + push + snap * 0.14), big * (1 - push - snap * 0.12), { size: 1, hot: gone > 0.34 ? 0 : 1 }); }
  const mood = waiting ? 'alarmed' : gone < 0.24 ? 'terror' : 'full';
  const glance = waiting ? Math.sin(time * 0.9) : -1; const look = glance > 0.55 ? [-0.98, -0.62] : [-0.95, 0.12];
  drawCat(pen, between(CLOSE.cat[0], CAT_AT[0]), between(CLOSE.cat[1], CAT_AT[1]), between(CLOSE.size, CAT_SIZE), { ...FEELINGS[mood], look, dry: true }, time, { hat: hatFor(best), air: 900 * clamp(gone / 0.3) ** 2, flip: 5 * clamp(gone / 0.3) ** 2, tilt: -0.05 + Math.sin(time * 34) * 0.004 * tremble, tall: waiting ? 1 + Math.sin(time * 2.4) * 0.008 : 1 - 0.09 * Math.sin(Math.PI * clamp((gone - 0.22) / 0.3)), wide: waiting ? 1 : 1 + 0.07 * Math.sin(Math.PI * clamp((gone - 0.22) / 0.3)) });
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
    shine(pen, ox, oy, 230, 'rgba(255,190,60,0.5)'); put(pen, 'letter-o', ox, oy, 0.1 + gone * (waiting ? 0 : 5), 1.02 * grow);
  }
  if (waiting) put(pen, 'cat-paw-up', px - 2, py - 6, Math.sin(time * 29) * 0.02, 1.1); else drawPaw(pen, line, { size: 1.05, grab: 1 });
  if (sy < 1100 && !bites) put(pen, 'snapper-teeth-3', sx, sy, 0.03, big * (1 + push), big * (1 - push));
  drawCounter(pen, place);
  put(pen, 'cat-grip', between(CLOSE.grip[0], GRIP_AT[0]), between(CLOSE.grip[1], GRIP_AT[1]), 0, between(CLOSE.gripSize, GRIP_SIZE));
  if (left > 0) {
    const slide = (1 - left) * -500; const press = waiting ? Math.max(0, Math.sin(time * 4)) * 5 : 9; const keyX = 226 + slide;
    for (const [y, words, size, color] of [[461, 'HOLD TO STEAL SUSHI', 36, '#ffffff'], [512, 'LET GO BEFORE', 46, '#ffd84a'], [570, 'THE BITE!', 55, '#ff765a']]) say(pen, words, 38 + slide, y, size, color, { weight: 0.22 });
    shine(pen, keyX, 690, 250, 'rgba(255,170,30,0.45)', 1, 0.5); putSign(pen, 'key', keyX, 684 + press, 0, 1.46, 1); say(pen, 'PRESS SPACE', keyX, 665 + press, 37, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
    drawClock(pen, 484 + slide, 690, 0.76, RUN_SECONDS); say(pen, 'SEC', 543 + slide, 672, 36, '#ffffff', { weight: 0.22 });
    let at = 40 + slide; for (const [count, what] of IN_THE_HOUSE) { say(pen, `${count}`, at, 759, 33, '#ffd84a', { weight: 0.25 }); at += measure(`${count}`, 33, 0.25) + 14; say(pen, what, at, 759, 33, '#dfe6ff', { weight: 0.22 }); at += measure(what, 33, 0.22) + 56; }
    if (best) { say(pen, 'BEST', 1160 - slide, 249, 24, '#ffffff', { align: 0.5, weight: 0.21 }); say(pen, commas(best), 1160 - slide, 279, Math.min(34, (34 * 206) / measure(commas(best), 34, 0.22)), '#ffd84a', { align: 0.5, weight: 0.22 }); }
    if (!sound) say(pen, 'SOUND OFF: M', 1050, 770, 18, '#8f9be0');
  }
  return go;
}
