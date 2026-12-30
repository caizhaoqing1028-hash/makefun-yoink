// Always on the screen: the score, the seconds, the level (1 to 5) and the lives.
import { LIVES } from './a-60-second-run.js';
import { RUN_SECONDS, isLastRush, secondsLeft } from './last-10-seconds-pay-double.js';
import { LEVELS } from './5-levels-each-faster-new-dangers.js';
import { WIDE } from './sushi-bar.js';
import { INK, commas, say } from './labels.js';
import { gradient, shine, smooth } from './neon-ink.js';

const TAU = Math.PI * 2;
const CLOCK_AT = [582, 74];
/** The first heart, and how far it is to the next. */
export const HEARTS_AT = [1072, 58, 80];

export function heart(pen, x, y, size, full, beat = 0) {
  const shape = smooth([[0, 27, 1], [-28, 1], [-27, -18], [-13, -25], [0, -13, 1], [13, -25], [27, -18], [28, 1]], true);
  pen.save(); pen.translate(x, y); pen.scale(size * (1 + beat), size * (1 + beat));
  pen.lineJoin = 'round'; pen.lineWidth = 12; pen.strokeStyle = INK; pen.stroke(shape);
  if (full) { const paint = pen.createLinearGradient(0, -26, 0, 26); paint.addColorStop(0, '#b8fbff'); paint.addColorStop(0.45, '#41f3ff'); paint.addColorStop(1, '#0c9fe0'); pen.fillStyle = paint; pen.fill(shape); pen.fillStyle = 'rgba(255,255,255,0.95)'; pen.beginPath(); pen.ellipse(-14, -11, 7, 4.6, -0.6, 0, TAU); pen.fill(); } else { pen.fillStyle = '#1c1452'; pen.fill(shape); pen.lineWidth = 4.5; pen.strokeStyle = '#8f8cf0'; pen.stroke(shape); }
  pen.restore();
}

/** From cool to hot: the colour of every level. */
export const HEAT = ['#41f3ff', '#8dff5a', '#ffd84a', '#ff9626', '#ff4436'];
/** Five steps, one for each level: every one is higher and hotter than the last, and lit as soon as it is reached. */
export function levelLamps(pen, x, y, level, wide = 46, high = 34) {
  for (let index = 0; index < LEVELS.length; index += 1) {
    const left = x + index * (wide + 9); const tall = high * (0.36 + 0.16 * index); const top = y + high - tall; pen.fillStyle = INK; pen.beginPath(); pen.roundRect(left - 5, top - 5, wide + 10, tall + 10, 11); pen.fill();
    pen.fillStyle = index <= level ? HEAT[index] : '#443a9e'; pen.beginPath(); pen.roundRect(left, top, wide, tall, 7); pen.fill();
    if (index <= level) { pen.fillStyle = 'rgba(255,255,255,0.6)'; pen.beginPath(); pen.roundRect(left + 6, top + 3, wide - 12, 4, 2); pen.fill(); }
  }
}

/** The minute as a fuse along the bottom of the bar: it burns from the right, and what is left of it is what is left. */
function drawFuse(pen, left, rush) {
  const y = 119; const end = Math.max(8, WIDE * (left / RUN_SECONDS)); const color = rush ? '#ff9d2e' : '#41f3ff';
  pen.save(); pen.fillStyle = INK; pen.fillRect(0, y - 9, WIDE, 18); pen.fillStyle = '#2c2478'; pen.fillRect(0, y - 5, WIDE, 10);
  pen.fillStyle = gradient(pen, 0, 0, end, 0, rush ? '#ffd84a' : '#5a7bff', color); pen.fillRect(0, y - 5, end, 10); pen.fillStyle = 'rgba(255,255,255,0.75)'; pen.fillRect(0, y - 3, end, 3);
  pen.restore();
}

/** The spark at its end, over everything else up here. */
function drawSpark(pen, left, time) {
  const y = 119; const end = Math.max(8, WIDE * (left / RUN_SECONDS)); pen.save();
  const flare = 1 + 0.2 * Math.sin(time * 41) + 0.12 * Math.sin(time * 67); shine(pen, end, y, 74 * flare, 'rgba(255,150,40,0.95)'); shine(pen, end, y, 26 * flare, '#fff6d0');
  pen.fillStyle = '#fffbe6'; pen.strokeStyle = '#ffe08a'; pen.lineCap = 'round'; pen.lineWidth = 4; pen.beginPath(); pen.arc(end, y, 9, 0, TAU); pen.fill();
  for (let spark = 0; spark < 7; spark += 1) { const age = (time * 2.6 + spark * 0.37) % 1; const angle = spark * 2.4 + Math.floor(time * 2.6 + spark * 0.37) * 1.7; const far = 14 + age * 34; pen.globalAlpha = 1 - age; pen.beginPath(); pen.moveTo(end + Math.cos(angle) * far, y + Math.sin(angle) * far * 0.8); pen.lineTo(end + Math.cos(angle) * (far + 9), y + Math.sin(angle) * (far + 9) * 0.8); pen.stroke(); }
  pen.restore();
}

/** The seconds in a ring that empties. */
export function drawClock(pen, x, y, size, left, { rush = false } = {}) {
  pen.save(); pen.translate(x, y); pen.scale(size, size);
  pen.strokeStyle = INK; pen.lineWidth = 26; pen.fillStyle = '#150b4a'; pen.beginPath(); pen.arc(0, 0, 62, 0, TAU); pen.fill(); pen.stroke();
  pen.lineCap = 'round'; pen.strokeStyle = '#3b3390'; pen.lineWidth = 11; pen.stroke(); pen.strokeStyle = rush ? '#ffd84a' : '#ffffff'; pen.beginPath(); pen.arc(0, 0, 62, -TAU / 4 - (TAU * left) / RUN_SECONDS, -TAU / 4); pen.stroke();
  say(pen, String(Math.ceil(left)), 0, -33, 66, rush ? '#ffd84a' : '#ffffff', { align: 0.5, weight: 0.24, space: 0.12 });
  pen.restore();
}

export function drawHud(pen, run, shown, { hop = 0, time = 0, lost = 0, healed = 0, lives = run.lives, record = false } = {}) {
  const left = secondsLeft(run); const rush = isLastRush(run);
  pen.save();
  pen.fillStyle = gradient(pen, 0, 0, 0, 124, '#0b0636', '#120a4c'); pen.fillRect(0, 0, WIDE, 122);
  pen.fillStyle = gradient(pen, 0, 123, 0, 152, 'rgba(6,3,30,0.75)', 'rgba(6,3,30,0)'); pen.fillRect(0, 123, WIDE, 30);
  drawFuse(pen, left, rush);
  say(pen, record ? 'NEW BEST!' : 'SCORE', 34, 8, 29, record ? '#ffd84a' : '#c4d0ff', { weight: 0.21, space: 0.2 });
  say(pen, commas(shown), 34, 46 - hop * 3, 60 + hop * 6, hop > 0.15 || record ? '#ffe36a' : '#ffffff', { weight: 0.22, space: 0.16 });
  // the seconds, the biggest thing up here after the score
  const beat = rush ? Math.max(0, 1 - (1 - (left % 1)) * 3) * 0.16 : 0;
  say(pen, 'TIME', CLOCK_AT[0] - 72, 8, 29, rush ? '#ffd84a' : '#c4d0ff', { align: 1, weight: 0.21, space: 0.2 });
  drawClock(pen, CLOCK_AT[0], CLOCK_AT[1], 1 + beat, left, { rush });
  drawSpark(pen, left, time);
  levelLamps(pen, 702, 7, run.level, 54, 38);
  say(pen, `LEVEL ${run.level + 1}/${LEVELS.length}`, 700, 55, 47, HEAT[run.level], { weight: 0.22 });
  const [first, high, step] = HEARTS_AT; const alarm = lives === 1 ? 0.1 * Math.max(0, Math.sin(time * 9)) ** 2 : 0; // the last one beats harder
  const last = lives === 1 && !lost; // two words say more than two hollow hearts
  if (last) for (const [word, y] of [['LAST', 12], ['LIFE!', 60]]) say(pen, word, first + 50, y, 41, '#ffffff', { weight: 0.24 });
  for (let index = 0; index < (last ? 1 : LIVES); index += 1) {
    const beat = index === lives && lost > 0 ? lost * 0.6 : index === lives - 1 && healed > 0 ? Math.sin(healed * Math.PI) * 0.5 : alarm + 0.03 * Math.sin(time * 6 + index);
    heart(pen, first + index * step, high, last ? 1.5 : 1.24, index < lives, beat);
  }
  pen.restore();
}
