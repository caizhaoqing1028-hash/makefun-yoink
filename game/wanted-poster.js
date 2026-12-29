// Whoever has played before finds a poster where the sign used to hang: the thief in its best hat, and what it has got
// away with so far as the reward.
import { FEELINGS, drawCat } from './cat.js';
import { put, gradient, shine } from './neon-ink.js';
import { commas, measure } from './labels.js';
import { write } from './lettering.js';
import { hatFor } from './ranks.js';

const WIDE = 192; const HIGH = 268; const PRINT = '#5a1034';
const printed = (pen, text, y, size, color, weight) => write(pen, text, 0, y, Math.min(size, (size * (WIDE - 30)) / measure(text, size, weight)), color, { align: 0.5, weight });

/** (x, y) is the nail it hangs from. */
export function drawPoster(pen, best, x, y, time) {
  pen.save(); pen.translate(x, y); pen.rotate(0.045 + 0.035 * Math.sin(time * 1.3));
  shine(pen, 0, HIGH / 2, 190, 'rgba(255,60,200,0.5)');
  pen.fillStyle = 'rgba(6,2,34,0.5)'; pen.fillRect(-WIDE / 2 + 8, 10, WIDE, HIGH); // its shadow
  pen.fillStyle = gradient(pen, 0, 0, 0, HIGH, '#fff0c4', [0.7, '#ffd999'], [1, '#f0a860']); pen.beginPath(); // the paper, a little torn at the foot
  pen.moveTo(-WIDE / 2, 0); pen.lineTo(WIDE / 2, 0); pen.lineTo(WIDE / 2, HIGH - 12); for (let tear = 0; tear <= 8; tear += 1) pen.lineTo(WIDE / 2 - (tear * WIDE) / 8, HIGH - (tear % 2 ? 0 : 7) - (tear === 3 ? 6 : 0)); pen.closePath(); pen.fill();
  printed(pen, 'WANTED', 14, 38, PRINT, 0.27);
  pen.save(); pen.translate(0, 124); pen.beginPath(); pen.rect(-80, -64, 160, 130); pen.fillStyle = gradient(pen, 0, -64, 0, 66, '#ff5a9a', '#8a1d8a'); pen.fill(); pen.clip();
  pen.fillStyle = 'rgba(255,235,245,0.6)'; for (let mark = 0; mark < 4; mark += 1) pen.fillRect(-80, -46 + mark * 34, 160, 3);
  drawCat(pen, 0, 26, 0.27, { ...FEELINGS.innocent, look: [Math.sin(time * 0.9) > 0 ? 0.5 : -0.5, -0.2] }, time, { hat: hatFor(best) }); pen.restore();
  pen.strokeStyle = PRINT; pen.lineWidth = 4; pen.strokeRect(-80, 60, 160, 130);
  printed(pen, 'BEST', 200, 19, PRINT, 0.24); printed(pen, commas(best), 223, 33, '#c4123c', 0.26);
  put(pen, 'cat-pupil', 0, 7, 0, 0.13); pen.restore(); // the nail
}
