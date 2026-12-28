// The end of a run. Caught: a police photograph, with whoever did it wearing the cap. Not caught in 60 seconds: a
// WANTED poster, and the score is the reward. Either way: score, best, what got you, best yoink, rank, and one key.
import { WIDE, HIGH } from './sushi-bar.js';
import { FEELINGS, drawCat } from './cat.js';
import { put } from './pictures.js';
import { commas, gold, goldWidth, measure, say, shout } from './labels.js';
import { gradient, roundGradient, shine } from './ink.js';

export const RANKS = [
  [0, 'HUNGRY KITTEN'], [20000, 'CRUMB THIEF'], [60000, 'SNACK SNATCHER'], [120000, 'SUSHI BURGLAR'],
  [220000, 'CAT BURGLAR'], [350000, 'MASTER THIEF'], [520000, 'MOST WANTED'], [750000, 'LEGEND OF THE NIGHT'],
];
export const rankOf = (score) => RANKS.reduce((found, rank, index) => (score >= rank[0] ? index : found), 0);
const CULPRITS = { snapper: 'THE SNAPPER', swordfish: 'THE SWORDFISH', octopus: 'THE OCTOPUS', chef: 'THE CHEF' };

const clamp = (t) => Math.min(1, Math.max(0, t));
const settle = (t) => 1 + 2.2 * (clamp(t) - 1) ** 3 + 1.2 * (clamp(t) - 1) ** 2;

function station(pen) { // the wall with the height marks
  pen.fillStyle = gradient(pen, 0, 0, 0, HIGH, '#0e4a6e', '#0b3560', '#071c40'); pen.fillRect(0, 0, WIDE, HIGH);
  pen.fillStyle = roundGradient(pen, 930, 360, 40, 640, 'rgba(120,250,255,0.75)', [0.45, 'rgba(50,170,220,0.38)'], [1, 'rgba(4,20,60,0)']); pen.fillRect(0, 0, WIDE, HIGH);
  for (let mark = 0; mark < 9; mark += 1) { const y = 76 + mark * 84; pen.fillStyle = mark % 2 ? 'rgba(190,250,255,0.34)' : 'rgba(220,255,255,0.75)'; pen.fillRect(610, y, 670, mark % 2 ? 4 : 7); if (mark % 2 === 0) say(pen, String(90 - mark * 10), 1232, y - 36, 27, '#d9fdff', { align: 0.5 }); }
}

function culpritPicture(pen, danger, x, y, time) {
  const nod = Math.sin(time * 4) * 0.05;
  pen.save(); pen.translate(x, y); pen.rotate(nod);
  shine(pen, 0, 0, 170, 'rgba(255,50,20,0.5)');
  if (danger === 'octopus') { put(pen, 'octopus', 0, 0, 0, 0.74); put(pen, 'cap', 0, -84, -0.06, 0.74); } else if (danger === 'swordfish') { put(pen, 'swordfish-up', 0, -236, 0, 0.6); put(pen, 'cap', 0, -176, -0.08, 0.6); } else if (danger === 'chef') { put(pen, 'chef-bare', 0, 22, 0, 0.66); put(pen, 'cap', 0, -92, -0.06, 0.78); } else { put(pen, 'snapper-0', 0, 0, 0, 0.56); put(pen, 'cap', 0, -84, -0.08, 0.72); }
  pen.restore();
}

/** A quiet word and the loud one that answers it. */
function pair(pen, quiet, loud, color, x, y) {
  say(pen, quiet, x, y, 32, '#a9deff', { weight: 0.2 });
  say(pen, loud, x + measure(quiet, 32) + 24, y - 2, 36, color, { weight: 0.23 });
}

/** `age` counts from the moment the picture was taken. */
export function drawGameOver(pen, result, age, time) {
  const { score, best, record, eaten, bestHaul, bestCount, how, by } = result; const caught = how === 'caught';
  station(pen);
  const drop = (1 - settle(age / 0.34)) * 240;
  drawCat(pen, 898, 392 + drop, 0.93, caught ? { ...FEELINGS.dizzy } : { ...FEELINGS.star, look: [0, 0] }, time, { tilt: Math.sin(time * 1.6) * 0.035 });
  if (!caught) put(pen, 'shades', 898, 378 + drop, Math.sin(time * 1.6) * 0.035, 1.05);
  // the board in its paws
  const by_ = 676 + drop * 1.4;
  put(pen, 'slate', 898, by_, 0.02, 1.06);
  pen.save(); pen.translate(898, by_); pen.rotate(0.02);
  say(pen, String(eaten), 0, -52, 62, '#ffd84a', { align: 0.5, weight: 0.24 }); say(pen, 'SUSHI STOLEN', 0, 22, 32, '#ffffff', { align: 0.5, weight: 0.21 });
  pen.restore();
  put(pen, 'cat-grip', 738, by_ - 82, -0.12, 0.74); put(pen, 'cat-grip', 1058, by_ - 80, 0.12, 0.74);
  if (caught) culpritPicture(pen, by, 1186, 664 + drop * 1.8, time);
  // what it came to
  pen.fillStyle = gradient(pen, 0, 0, 660, 0, 'rgba(5,8,44,0.93)', [0.82, 'rgba(5,10,48,0.8)'], [1, 'rgba(5,14,54,0)']); pen.fillRect(0, 0, 664, HIGH);
  const slide = (delay) => (1 - settle((age - delay) / 0.24)) * -640;
  shout(pen, caught ? 'GAME OVER' : 'GOT AWAY!', 316 + slide(0.02), 88, 78, { face: '#ffffff', side: caught ? '#e01230' : '#0a8fd8', turn: -0.025 });
  const count = score * clamp((age - 0.08) / 0.4); const text = commas(count);
  gold(pen, text, 44 + slide(0.05), 230, Math.min(156, (560 * 100) / goldWidth(commas(score), 100)), { align: 0, hop: (index) => Math.max(0, Math.sin(time * 5 - index * 0.6)) * (record ? 9 : 0) });
  if (record) shout(pen, 'NEW BEST!', 236 + slide(0.1), 346, 58, { face: '#ffe36a', side: '#b85a00', turn: -0.03, grow: 1 + 0.04 * Math.sin(time * 9) }); else say(pen, `BEST ${commas(best)}`, 56 + slide(0.1), 324, 46, '#ffd84a', { weight: 0.21 });
  const rank = rankOf(score); const next = RANKS[rank + 1];
  if (caught) { pair(pen, 'CAUGHT BY', CULPRITS[by], '#ff7a5c', 56 + slide(0.14), 410); } else say(pen, 'NOBODY SAW A THING', 56 + slide(0.14), 410, 38, '#a9deff', { weight: 0.21 });
  pair(pen, 'BEST YOINK', `+${commas(bestHaul)}`, '#ffd84a', 56 + slide(0.17), 470);
  say(pen, RANKS[rank][1], 56 + slide(0.2), 536, 50, '#ffffff', { weight: 0.24 });
  if (next) {
    const wide = 500; const from = RANKS[rank][0]; const share = clamp((score - from) / (next[0] - from)) * clamp((age - 0.3) / 0.4); const x = 56 + slide(0.23);
    pen.fillStyle = '#0a0530'; pen.beginPath(); pen.roundRect(x - 5, 603, wide + 10, 28, 14); pen.fill(); pen.fillStyle = '#2c3a86'; pen.beginPath(); pen.roundRect(x, 608, wide, 18, 9); pen.fill(); pen.fillStyle = '#ffd84a'; pen.beginPath(); pen.roundRect(x, 608, Math.max(18, wide * share), 18, 9); pen.fill();
    say(pen, `${commas(next[0] - score)} MORE: ${next[1]}`, 56 + slide(0.23), 638, 25, '#c9d6ff', { weight: 0.19 });
  }
  const press = Math.max(0, Math.sin(time * 4)) * 5;
  shine(pen, 176 + slide(0.1), 728, 180, 'rgba(255,170,30,0.4)', 1, 0.5); put(pen, 'key', 176 + slide(0.1), 726 + press, 0, 0.94); say(pen, 'SPACE', 176 + slide(0.1), 709 + press, 35, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
  say(pen, 'AGAIN!', 336 + slide(0.1), 702, 48, '#ffffff', { weight: 0.23 });
  // the flash of the camera
  const flash = clamp(1 - age / 0.3); if (flash > 0) { pen.save(); pen.globalAlpha = flash; pen.fillStyle = '#ffffff'; pen.fillRect(0, 0, WIDE, HIGH); pen.restore(); }
}
