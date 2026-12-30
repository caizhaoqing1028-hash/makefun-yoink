// The end of a run. Bitten: the culprit still has the arm between its teeth, and the cat sees stars. Not bitten in 60 seconds:
// gold light and falling sushi. Either way one tidy report: score, best, how far you got, what it cost, your rank, the way to
// the next one, and one key to go again.
import { WIDE, HIGH } from './sushi-bar.js';
import { drawArm } from './the-arm.js';
import { LEVELS } from './5-levels-each-faster-new-dangers.js';
import { FEELINGS, drawCat, fatness, lifted } from './cat.js';
import { put, putDanger, putSign, gradient, roundGradient, shine, walk } from './neon-ink.js';
import { commas, gold, goldWidth, measure, say, shout } from './labels.js';
import { RANKS, hatFor, rankOf } from './ranks.js';
import { gently } from './hit-stop-squash-flying-rice.js';

const CULPRITS = { snapper: 'SNAPPER', swordfish: 'SWORDFISH', octopus: 'OCTOPUS', chef: 'THE CHEF', bomb: 'THE BOMB', searchlight: 'THE LIGHT', mama: 'MAMA' };
/** What became of the haul. */
const FATES = { snapper: 'SNAPPER ATE', swordfish: 'SWORDFISH GOT', octopus: 'OCTOPUS KEPT', chef: 'THE CHEF CHOPPED', bomb: 'THE BOMB BLEW UP', searchlight: 'THE LIGHT COST', mama: 'MAMA ATE' };

const FREE = [946, 446, 0.93]; const HELD = [866, 654, 0.64]; // where the cat is and how big: it got away, or somebody has it by the arm
const RAIN = ['salmon', 'pudding', 'gold', 'tempura', 'roll', 'croissant', 'gold', 'drumstick', 'corn', 'pancakes', 'gold', 'riceball'];

const clamp = (t) => Math.min(1, Math.max(0, t));
const settle = (t) => 1 + 2.2 * (clamp(t) - 1) ** 3 + 1.2 * (clamp(t) - 1) ** 2;

function station(pen, time) { // caught: a wall in the dark, in the light of a police lamp going round
  pen.fillStyle = gradient(pen, 0, 0, 0, HIGH, '#3a0a52', '#2a0850', '#140438'); pen.fillRect(0, 0, WIDE, HIGH);
  pen.fillStyle = roundGradient(pen, 930, 340, 40, 640, 'rgba(255,128,140,0.25)', [0.45, 'rgba(244,56,110,0.13)'], [1, 'rgba(60,4,60,0)']); pen.fillRect(0, 0, WIDE, HIGH);
  const swing = Math.sin(time * 1.5);
  pen.save(); pen.globalCompositeOperation = 'lighter';
  for (const [side, color] of [[1, '40,110,255'], [-1, '255,70,40']]) { const x = 940 + 470 * swing * side; pen.fillStyle = roundGradient(pen, x, 60, 10, 420, `rgba(${color},0.8)`, [0.5, `rgba(${color},0.3)`], [1, `rgba(${color},0)`]); pen.fillRect(0, 0, WIDE, HIGH); }
  pen.restore();
}

function getaway(pen, time) { // nobody caught it: gold light, and it is raining sushi
  pen.fillStyle = gradient(pen, 0, 0, 0, HIGH, '#7a1fc8', '#4a12a0', '#24085e'); pen.fillRect(0, 0, WIDE, HIGH);
  pen.save(); pen.translate(FREE[0], 420); pen.rotate(time * 0.12); pen.fillStyle = roundGradient(pen, 0, 0, 60, 800, '#fff2a8', [0.42, '#ffbe3d'], [0.7, '#ff7a5e'], [1, '#9a2fd0']);
  for (let ray = 0; ray < 12; ray += 1) { const from = (ray * Math.PI) / 6; pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(Math.cos(from) * 1100, Math.sin(from) * 1100); pen.lineTo(Math.cos(from + 0.25) * 1100, Math.sin(from + 0.25) * 1100); pen.closePath(); pen.fill(); }
  pen.restore();
  for (let drop = 0; drop < 12; drop += 1) { const x = 640 + ((drop * 211) % 640); const y = ((time * (150 + (drop % 4) * 34) + drop * 197) % 960) - 80; put(pen, `sushi-${RAIN[drop]}`, x, y, time * (drop % 2 ? 1.1 : -0.9) + drop, 0.62); }
}

/** How it ended: whoever did it has the arm between the teeth, or whatever it has instead, and does not mean to let go. */
const ACT = [1026, 362];
const HOLDS = { mama: [38, 94], snapper: [26, 70], swordfish: [18, 128], bomb: [8, 62], octopus: [10, 92], chef: [34, 84], searchlight: [30, 60] };
/** Its picture, how big, and what of it closes in front of the arm. */
const PORTRAITS = { mama: ['mama-full', 0.66, 'mama-full-teeth'], snapper: ['snapper-1', 1.05, 'snapper-teeth-1'], swordfish: ['swordfish-up', 1.02], bomb: ['bomb', 2.6], octopus: ['octopus', 1.26], chef: ['chef-bare', 1.12], searchlight: ['copter', 1.46] };
const ASIDE = { swordfish: [0, -400], chef: [0, 38], searchlight: [68, 17] };
function theAct(pen, by, time) {
  const [x, y] = ACT; const chew = Math.sin(time * 9); const nod = Math.sin(time * 4.5) * 0.02; const sway = chew * 6; const [hx, hy] = [x + HOLDS[by][0], y + HOLDS[by][1]];
  const line = walk([[960, 830], [1050, 802], [1140, 744], [1178 + sway, 656], [1146 + sway, 566], [hx + 24 + sway * 0.4, hy + 52], [hx, hy]], 4);
  const [picture, size, teeth] = PORTRAITS[by]; const [dx, dy] = ASIDE[by] ?? [0, 0]; const [wide, tall] = [size * (1 + 0.012 * chew), size * (1 - 0.016 * chew)];
  shine(pen, x, y, 330, 'rgba(255,50,20,0.55)'); putDanger(pen, picture, x + dx, y + dy, nod, wide, tall, { size: Math.min(1, size) }); drawArm(pen, line, 0.86); if (teeth) put(pen, teeth, x, y, nod, wide, tall);
}

/** The report of the night. In every row a label stands on the left, and on the right what there is to say about it. */
const SHEET = { x: 40, y: 212, wide: 576, high: 446, in: 26 };
/** Draws in letters as narrow as it takes to get `long` into `room`. */
function squeeze(pen, x, y, long, room, draw) { const thin = Math.min(1, room / long); pen.save(); pen.translate(x, y); pen.scale(thin, 1); draw(room / thin); pen.restore(); }
function report(pen, rows, x, y, room) {
  rows.forEach(([label, value, color], index) => {
    const at = y + index * 48; if (index) { pen.fillStyle = 'rgba(130,160,255,0.22)'; pen.fillRect(x, at - 8, room, 3); }
    squeeze(pen, x, at, measure(label, 37, 0.2) + measure(value, 37, 0.24) + 30, room, (end) => { say(pen, label, 0, 0, 37, '#9fc4ff', { weight: 0.2 }); say(pen, value, end, 0, 37, color, { align: 1, weight: 0.24 }); });
  });
}
function newBest(pen, right, y, time) {
  const wide = measure('NEW BEST!', 32, 0.25) + 34; const beat = 1 + 0.03 * Math.sin(time * 9);
  pen.save(); pen.translate(right - wide / 2, y); pen.rotate(0.03); pen.scale(beat, beat); pen.beginPath(); pen.roundRect(-wide / 2, -25, wide, 50, 25); pen.fillStyle = '#ffd23a'; pen.fill(); pen.strokeStyle = '#8a4200'; pen.lineWidth = 4; pen.stroke();
  say(pen, 'NEW BEST!', 0, -16, 32, '#4a1238', { align: 0.5, thicker: 0, weight: 0.25 }); pen.restore();
}

/** `age` counts from the moment the picture was taken. */
export function drawGameOver(pen, result, age, time) {
  const { score, best, record, eaten, bestHaul, how, by, fresh, lost, level, seconds } = result; const caught = how === 'caught';
  if (caught) station(pen, time); else getaway(pen, time);
  const drop = (1 - settle(age / 0.34)) * 240; const [catX, catY, tall] = caught ? HELD : FREE;
  if (caught) theAct(pen, by, time);
  drawCat(pen, catX, catY + drop + lifted(fatness(eaten)) * tall, tall, caught ? { ...FEELINGS.dizzy } : { ...FEELINGS.star, look: [0, 0] }, time, { tilt: Math.sin(time * 1.6) * 0.035 + (caught ? -0.06 : 0), fat: fatness(eaten), hat: hatFor(score) });
  if (!caught) put(pen, 'shades', catX, catY - 13 + drop, Math.sin(time * 1.6) * 0.035, 0.97);
  // the report
  const slide = (delay) => (1 - settle((age - delay) / 0.24)) * -680; const rank = rankOf(score); const name = RANKS[rank][1]; const next = RANKS[rank + 1];
  pen.save(); pen.translate(slide(0.05), 0); const { x, y, wide, high } = SHEET; const left = x + SHEET.in; const room = wide - SHEET.in * 2;
  pen.beginPath(); pen.roundRect(x, y, wide, high, 30); pen.fillStyle = 'rgba(8,6,48,0.9)'; pen.fill();
  for (const [color, line] of [['rgba(70,230,255,0.28)', 14], ['#46e6ff', 5]]) { pen.strokeStyle = color; pen.lineWidth = line; pen.stroke(); }
  say(pen, 'SCORE', left, y + 22, 34, '#9fc4ff', { weight: 0.22 });
  if (record) newBest(pen, x + wide - 18, y + 38, time);
  else say(pen, `BEST ${commas(best)}`, x + wide - SHEET.in, y + 22, 34, '#ffd84a', { align: 1, weight: 0.22 });
  const count = score * clamp((age - 0.08) / 0.4); gold(pen, commas(count), left - 4, y + 126, Math.min(124, (room * 100) / goldWidth(commas(score), 100)), { align: 0, hop: (index) => Math.max(0, Math.sin(time * 5 - index * 0.6)) * (record ? 7 : 0) });
  report(pen, [[`LEVEL ${level} OF ${LEVELS.length}`, `${seconds} SEC`, '#ffffff'], caught && lost ? [FATES[by], commas(lost), '#ff6a5a'] : ['BEST YOINK', `+${commas(bestHaul)}`, '#ffd84a'], ['RANK', name, '#ffffff']], left, y + 204, room);
  const line = y + 356;
  if (next) {
    const from = RANKS[rank][0]; const share = clamp((score - from) / (next[0] - from)) * clamp((age - 0.3) / 0.4); const had = share + (clamp((score + lost - from) / (next[0] - from)) - share) * clamp((age - 1) / 0.25); // in red: how far the haul would have taken it that the last bite took
    for (const [grow, color, long] of [[5, '#050220', room], [0, '#2c3a86', room], [0, '#ff2f45', room * had], [0, '#ffc21a', Math.max(24, room * share)]]) { pen.fillStyle = color; pen.beginPath(); pen.roundRect(left - grow, line - grow, long + grow * 2, 24 + grow * 2, 12 + grow); pen.fill(); }
    const [gap, goal] = [commas(next[0] - score), `TO ${next[1]}`]; const at = measure(gap, 36, 0.24) + 18; squeeze(pen, left, line + 38, at + measure(goal, 36, 0.24), room, () => { say(pen, gap, 0, 0, 36, '#ffd84a', { weight: 0.24 }); say(pen, goal, at, 0, 36, '#ffffff', { weight: 0.24 }); });
  } else squeeze(pen, left, line + 14, measure('NOTHING LEFT TO STEAL!', 40, 0.24), room, () => say(pen, 'NOTHING LEFT TO STEAL!', 0, 0, 40, '#ffd84a', { weight: 0.24 })); // there is no higher rank than this
  pen.restore();
  const press = Math.max(0, Math.sin(time * 4)) * 5; const turns = fresh && Math.floor(Math.max(0, age - 2) / 1.3) % 2; // now and then it says why
  const offer = turns ? `SPACE: NEW FLOOR${fresh > 1 ? 'S' : ''}!` : 'SPACE: AGAIN!'; const fit = Math.min(58, (58 * 462) / measure(offer, 58, 0.25)); const keyX = x + wide / 2 + slide(0.1);
  shine(pen, keyX, 726, 330, 'rgba(255,170,30,0.45)', 1, 0.4); putSign(pen, 'key-wide', keyX, 730 + press, 0, 1.06, 1); say(pen, offer, keyX, 725 - fit / 2 + press, fit, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
  // right across the top: how it ended
  const lift = (1 - settle((age - 0.02) / 0.24)) * -240; const headline = caught ? `${CULPRITS[by]} GOT YOU!` : 'NOBODY SAW A THING!';
  const big = Math.min(94, (94 * 1180) / measure(headline, 94, 0.27)); shout(pen, headline, 46 + measure(headline, big, 0.27) / 2, 128 + lift, big, { face: caught ? '#ff5a40' : '#ffe36a', side: caught ? '#7a0420' : '#b85a00', turn: -0.012 });
  const label = caught ? 'GAME OVER' : 'GOT AWAY!'; shout(pen, label, 46 + measure(label, 48, 0.27) / 2, 44 + lift, 48, { face: '#ffffff', side: caught ? '#e01230' : '#0a8fd8', turn: -0.012 });
  // the flash of the camera
  const flash = gently(clamp(1 - age / 0.3), 0.35); if (flash > 0) { pen.save(); pen.globalAlpha = flash; pen.fillStyle = '#ffffff'; pen.fillRect(0, 0, WIDE, HIGH); pen.restore(); }
}
