// The end of a run. Bitten: the culprit still has the arm between its teeth, and the cat sees stars. Not bitten in 60 seconds:
// gold light and falling sushi. Either way one tidy report: score, best, how far you got, what it cost, how much is missing to
// the next rank, and one key to go again.
import { WIDE, HIGH } from './sushi-bar.js';
import { drawArm } from './the-arm.js';
import { LEVELS } from './5-levels-each-faster-new-dangers.js';
import { FEELINGS, drawCat, fatness, lifted } from './cat.js';
import { put, putDanger, putSign, gradient, roundGradient, shine, walk } from './neon-ink.js';
import { commas, gold, goldWidth, measure, say, shout } from './labels.js';
import { RANKS, hatFor, rankOf } from './ranks.js';
import { gently } from './hit-stop-squash-flying-rice.js';

/** What happened, in one word, and who it was. */
const ENDS = { snapper: 'CHOMPED!', swordfish: 'SKEWERED!', octopus: 'TIED UP!', chef: 'CHOPPED!', bomb: 'BLOWN UP!', searchlight: 'SPOTTED!', mama: 'SLURPED!' };
const CULPRITS = { snapper: 'SNAPPER', swordfish: 'SWORDFISH', octopus: 'OCTOPUS', chef: 'THE CHEF', bomb: 'THE BOMB', searchlight: 'THE LIGHT', mama: 'MAMA' };
/** What became of the haul. */
const FATES = { snapper: 'SNAPPER ATE', swordfish: 'SWORDFISH GOT', octopus: 'OCTOPUS KEPT', chef: 'THE CHEF CHOPPED', bomb: 'THE BOMB BLEW UP', searchlight: 'THE LIGHT COST', mama: 'MAMA ATE' };

const FREE = [946, 446, 0.93]; const HELD = [866, 690, 0.7]; // where the cat is and how big: it got away, or somebody has it by the arm
const RAIN = ['salmon', 'pudding', 'gold', 'tempura', 'roll', 'croissant', 'gold', 'drumstick', 'corn', 'pancakes', 'gold', 'riceball'];

const clamp = (t) => Math.min(1, Math.max(0, t));
const settle = (t) => 1 + 2.2 * (clamp(t) - 1) ** 3 + 1.2 * (clamp(t) - 1) ** 2;

function station(pen, time) { // caught: the bar behind them has gone red, and a police lamp is going round
  put(pen, 'title-bar', Math.sin(time * 0.23) * 14, 0); pen.fillStyle = gradient(pen, 0, 0, 0, HIGH, 'rgba(74,8,70,0.62)', 'rgba(50,8,72,0.5)', 'rgba(16,4,48,0.78)'); pen.fillRect(0, 0, WIDE, HIGH);
  pen.fillStyle = roundGradient(pen, 930, 340, 40, 640, 'rgba(255,128,140,0.3)', [0.45, 'rgba(244,56,110,0.16)'], [1, 'rgba(60,4,60,0)']); pen.fillRect(0, 0, WIDE, HIGH);
  const swing = Math.sin(time * 1.5);
  pen.save(); pen.globalCompositeOperation = 'lighter';
  for (const [side, color] of [[1, '40,110,255'], [-1, '255,70,40']]) { const x = 940 + 470 * swing * side; pen.fillStyle = roundGradient(pen, x, 60, 10, 420, `rgba(${color},0.6)`, [0.5, `rgba(${color},0.22)`], [1, `rgba(${color},0)`]); pen.fillRect(0, 0, WIDE, HIGH); }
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
const ACT = [962, 330]; const LARGE = 1.14;
const HOLDS = { mama: [38, 94], snapper: [26, 70], swordfish: [18, 128], bomb: [8, 62], octopus: [10, 92], chef: [34, 84], searchlight: [30, 60] };
/** Its picture, how big, and what of it closes in front of the arm. */
const PORTRAITS = { mama: ['mama-full', 0.66, 'mama-full-teeth'], snapper: ['snapper-1', 1.05, 'snapper-teeth-1'], swordfish: ['swordfish-up', 1.02], bomb: ['bomb', 2.6], octopus: ['octopus', 1.26], chef: ['chef-bare', 1.12], searchlight: ['copter', 1.46] };
const ASIDE = { swordfish: [0, -400], chef: [0, 38], searchlight: [68, 17] };
function theAct(pen, by, time) {
  const chew = Math.sin(time * 9); const nod = Math.sin(time * 4.5) * 0.02; const sway = chew * 6; const [hx, hy] = HOLDS[by];
  pen.save(); pen.translate(ACT[0], ACT[1]); pen.scale(LARGE, LARGE);
  const line = walk([[-40, 420], [50, 392], [130, 350], [172 + sway, 270], [128 + sway, 186], [hx + 24 + sway * 0.4, hy + 46], [hx, hy]], 4);
  if (by === 'mama') {
    pen.restore(); pen.save(); const [bx, by_] = [986, 474]; pen.translate(bx, by_); pen.rotate(nod); pen.scale(1 + 0.01 * chew, 1 - 0.014 * chew); pen.translate(-bx, -by_); shine(pen, 930, 330, 400, 'rgba(255,50,20,0.5)'); put(pen, 'end-mama', 0, 0);
    drawArm(pen, walk([[1000, 850], [1090, 822], [1170, 764], [1204 + sway, 684], [1172 + sway, 606], [1096 + sway * 0.7, 560], [1026 + sway * 0.4, 526], [bx, by_ + 4], [bx - 8, by_ - 18]], 4), 0.9); put(pen, 'end-teeth', 0, 0); pen.restore(); return;
  }
  const [picture, size, teeth] = PORTRAITS[by]; const [dx, dy] = ASIDE[by] ?? [0, 0]; const [wide, tall] = [size * (1 + 0.012 * chew), size * (1 - 0.016 * chew)];
  shine(pen, 0, 0, 330, 'rgba(255,50,20,0.55)'); putDanger(pen, picture, dx, dy, nod, wide, tall, { size: Math.min(1, size) }); drawArm(pen, line, 0.8); if (teeth) put(pen, teeth, 0, 0, nod, wide, tall);
  pen.restore();
}

/** The report of the night. In every row a label stands on the left, and on the right what there is to say about it. */
const SHEET = { x: 36, y: 300, wide: 566, high: 338, in: 28 };
/** Draws in letters as narrow as it takes to get `long` into `room`. */
function squeeze(pen, x, y, long, room, draw) { const thin = Math.min(1, room / long); pen.save(); pen.translate(x, y); pen.scale(thin, 1); draw(room / thin); pen.restore(); }
function row(pen, [label, value, color, first = '#ffffff'], x, y, room, size = 46) {
  squeeze(pen, x, y, measure(label, size, 0.23) + measure(value, size, 0.25) + (value ? 24 : 0), room, (end) => { say(pen, label, 0, 0, size, first, { weight: 0.23 }); if (value) say(pen, value, end, 0, size, color, { align: 1, weight: 0.25 }); });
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
  say(pen, 'SCORE', left, y + 24, 34, '#9fc4ff', { weight: 0.22 });
  if (record) newBest(pen, x + wide - 18, y + 40, time);
  else say(pen, `BEST ${commas(best)}`, x + wide - SHEET.in, y + 24, 34, '#ffd84a', { align: 1, weight: 0.22 });
  const count = score * clamp((age - 0.08) / 0.4); gold(pen, commas(count), left - 4, y + 130, Math.min(120, (room * 100) / goldWidth(commas(score), 100)), { align: 0, hop: (index) => Math.max(0, Math.sin(time * 5 - index * 0.6)) * (record ? 7 : 0) });
  const line = y + 200;
  if (next) {
    const from = RANKS[rank][0]; const share = clamp((score - from) / (next[0] - from)) * clamp((age - 0.3) / 0.4); const had = share + (clamp((score + lost - from) / (next[0] - from)) - share) * clamp((age - 1) / 0.25); // in red: how far the haul would have taken it that the last bite took
    for (const [grow, color, long] of [[5, '#050220', room], [0, '#2c3a86', room], [0, '#ff2f45', room * had], [0, '#ffc21a', Math.max(46, room * share)]]) { pen.fillStyle = color; pen.beginPath(); pen.roundRect(left - grow, line - grow, long + grow * 2, 46 + grow * 2, 23 + grow); pen.fill(); }
    pen.fillStyle = 'rgba(255,255,255,0.4)'; pen.beginPath(); pen.roundRect(left + 16, line + 8, Math.max(0, room * had - 32), 9, 4.5); pen.fill();
    row(pen, [commas(next[0] - score), `TO ${next[1]}`, '#ffffff', '#ffd84a'], left, line + 70, room, 44);
  } else row(pen, [`${name}!`, '', '#ffffff', '#ffd84a'], left, line + 14, room, 60); // there is no higher rank than this
  pen.restore();
  const press = Math.max(0, Math.sin(time * 4)) * 5; const turns = fresh && Math.floor(Math.max(0, age - 2) / 1.3) % 2; // now and then it says why
  const offer = turns ? `SPACE: NEW FLOOR${fresh > 1 ? 'S' : ''}!` : 'SPACE: AGAIN!'; const fit = Math.min(58, (58 * 462) / measure(offer, 58, 0.25)); const keyX = x + wide / 2 + slide(0.1);
  shine(pen, keyX, 724, 330, 'rgba(255,170,30,0.45)', 1, 0.4); putSign(pen, 'key-wide', keyX, 728 + press, 0, 1.06, 1); say(pen, offer, keyX, 723 - fit / 2 + press, fit, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
  // above it: how it ended, and at the other side how far it went
  const lift = (1 - settle((age - 0.02) / 0.24)) * -290; const colors = caught ? { face: '#ff5a40', side: '#7a0420' } : { face: '#ffe36a', side: '#b85a00' };
  const label = caught ? 'GAME OVER' : 'THE NIGHT IS OVER'; shout(pen, label, 42 + measure(label, 42, 0.27) / 2, 42 + lift, 42, { face: '#ffffff', side: caught ? '#e01230' : '#0a8fd8', turn: -0.012 });
  const end = caught ? ENDS[by] : 'GOT AWAY!'; const big = Math.min(112, (112 * 552) / measure(end, 112, 0.27)); shout(pen, end, 42 + measure(end, big, 0.27) / 2, 142 + lift, big, { ...colors, turn: -0.012 });
  pen.save(); pen.translate(slide(0.02), 0); row(pen, !caught ? ['BEST YOINK', `+${commas(bestHaul)}`, '#ffd84a'] : lost ? [FATES[by], commas(lost), '#ff6a5a'] : [`${CULPRITS[by]} GOT YOU`, '', '#ffffff'], left - 16, 232, wide - 20, 46); pen.restore();
  say(pen, `LEVEL ${level} OF ${LEVELS.length}, ${seconds} SEC`, 1246, 24 + lift, 34, '#ffffff', { align: 1, weight: 0.23 });
  // the flash of the camera
  const flash = gently(clamp(1 - age / 0.3), 0.35); if (flash > 0) { pen.save(); pen.globalAlpha = flash; pen.fillStyle = '#ffffff'; pen.fillRect(0, 0, WIDE, HIGH); pen.restore(); }
}
