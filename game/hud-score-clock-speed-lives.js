// Always on the screen: the score, the seconds, how fast the bar runs (1 to 5) and the lives.
import { LIVES } from './a-60-second-run.js';
import { isLastRush, secondsLeft } from './last-10-seconds-pay-double.js';
import { SPEEDS } from './5-speeds-each-adds-a-danger.js';
import { WIDE } from './sushi-bar.js';
import { INK, commas, say } from './labels.js';
import { gradient, smooth } from './neon-ink.js';

const TAU = Math.PI * 2;
export const SCORE_AT = [34, 30];

export function heart(pen, x, y, size, full, beat = 0) {
  const shape = smooth([[0, 27, 1], [-28, 1], [-27, -18], [-13, -25], [0, -13, 1], [13, -25], [27, -18], [28, 1]], true);
  pen.save(); pen.translate(x, y); pen.scale(size * (1 + beat), size * (1 + beat));
  pen.lineJoin = 'round'; pen.lineWidth = 12; pen.strokeStyle = INK; pen.stroke(shape);
  if (full) { const paint = pen.createLinearGradient(0, -26, 0, 26); paint.addColorStop(0, '#b8fbff'); paint.addColorStop(0.45, '#41f3ff'); paint.addColorStop(1, '#0c9fe0'); pen.fillStyle = paint; pen.fill(shape); pen.fillStyle = 'rgba(255,255,255,0.95)'; pen.beginPath(); pen.ellipse(-14, -11, 7, 4.6, -0.6, 0, TAU); pen.fill(); } else { pen.fillStyle = '#2c2468'; pen.fill(shape); }
  pen.restore();
}

/** Five lamps, one for each speed; the ones passed are lit, this one is gold. */
export function speedLamps(pen, x, y, speed, wide = 46, high = 22) {
  for (let index = 0; index < SPEEDS.length; index += 1) {
    const left = x + index * (wide + 9); pen.fillStyle = INK; pen.beginPath(); pen.roundRect(left - 5, y - 5, wide + 10, high + 10, 14); pen.fill();
    pen.fillStyle = index < speed ? '#41f3ff' : index === speed ? '#ffd84a' : '#3b3390'; pen.beginPath(); pen.roundRect(left, y, wide, high, 9); pen.fill();
    if (index <= speed) { pen.fillStyle = 'rgba(255,255,255,0.6)'; pen.beginPath(); pen.roundRect(left + 6, y + 4, wide - 12, 5, 3); pen.fill(); }
  }
}

export function drawHud(pen, run, shown, { hop = 0, time = 0, lost = 0 } = {}) {
  const left = secondsLeft(run); const rush = isLastRush(run); const seconds = Math.ceil(left);
  pen.save();
  pen.fillStyle = gradient(pen, 0, 0, 0, 124, '#0b0636', '#120a4c'); pen.fillRect(0, 0, WIDE, 122);
  pen.fillStyle = rush ? '#ffd84a' : '#5f6cff'; pen.fillRect(0, 119, WIDE, 4); pen.fillStyle = gradient(pen, 0, 123, 0, 152, 'rgba(6,3,30,0.75)', 'rgba(6,3,30,0)'); pen.fillRect(0, 123, WIDE, 30);
  say(pen, 'SCORE', 36, 16, 23, '#9fb0ff', { weight: 0.19, space: 0.24 });
  say(pen, commas(shown), 36, 51 - hop * 3, 60 + hop * 6, hop > 0.15 ? '#ffe36a' : '#ffffff', { weight: 0.22, space: 0.16 });
  // the clock: a ring that empties
  const cx = 590; const cy = 64; const beat = rush ? Math.max(0, 1 - (1 - (left % 1)) * 3) * 0.16 : 0;
  pen.save(); pen.translate(cx, cy); pen.scale(1 + beat, 1 + beat);
  pen.lineCap = 'round'; pen.strokeStyle = INK; pen.lineWidth = 22; pen.fillStyle = '#150b4a'; pen.beginPath(); pen.arc(0, 0, 50, 0, TAU); pen.fill(); pen.stroke();
  pen.strokeStyle = '#3b3390'; pen.lineWidth = 10; pen.stroke(); pen.strokeStyle = rush ? '#ffd84a' : '#ffffff'; pen.beginPath(); pen.arc(0, 0, 50, -TAU / 4 - (TAU * left) / 60, -TAU / 4); pen.stroke();
  say(pen, String(seconds), 0, -24, 48, rush ? '#ffd84a' : '#ffffff', { align: 0.5, weight: 0.23, space: 0.14 });
  pen.restore();
  speedLamps(pen, 700, 28, run.speed);
  say(pen, `SPEED ${run.speed + 1} OF ${SPEEDS.length}`, 700, 70, 32, '#ffd84a', { weight: 0.21 });
  for (let index = 0; index < LIVES; index += 1) heart(pen, 1086 + index * 74, 60, 1.12, index < run.lives, index === run.lives && lost > 0 ? lost * 0.6 : 0.03 * Math.sin(time * 6 + index));
  pen.restore();
}
