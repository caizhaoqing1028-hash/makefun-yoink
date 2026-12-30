// The end of a run. Caught: a police photograph, with whoever did it wearing the cap. Not caught in 60 seconds: gold
// light and falling sushi. Either way: score, best, what got you, best yoink, rank, how far to the next, and one key.
import { WIDE, HIGH } from './sushi-bar.js';
import { FEELINGS, drawCat, drawHat, fatness, lifted } from './cat.js';
import { put, putDanger, putSign, gradient, roundGradient, shine } from './neon-ink.js';
import { commas, gold, goldWidth, measure, say, shout } from './labels.js';
import { RANKS, hatFor, rankOf } from './ranks.js';
import { gently } from './hit-stop-squash-flying-rice.js';

const CULPRITS = { snapper: 'SNAPPER', swordfish: 'SWORDFISH', octopus: 'OCTOPUS', chef: 'THE CHEF', bomb: 'THE BOMB', searchlight: 'THE LIGHT', mama: 'MAMA' };
/** What became of the haul. Until COST_AT the screen says who it was, and then this, and how much it came to. */
const FATES = { snapper: 'SNAPPER ATE THE HAUL', swordfish: 'SWORDFISH GOT THE HAUL', octopus: 'OCTOPUS KEPT THE HAUL', chef: 'THE CHEF CHOPPED IT UP', bomb: 'THE BOMB BLEW IT UP', searchlight: 'THE LIGHT COST YOU', mama: 'MAMA ATE THE HAUL' };
const COST_AT = 1.4;

const PHOTO_X = 946; const PHOTO_Y = 424; const PHOTO_SIZE = 0.93; // leaves room for a hat under the headline
const RAIN = ['salmon', 'pudding', 'gold', 'tempura', 'roll', 'croissant', 'gold', 'drumstick', 'corn', 'pancakes', 'gold', 'riceball'];

const clamp = (t) => Math.min(1, Math.max(0, t));
const settle = (t) => 1 + 2.2 * (clamp(t) - 1) ** 3 + 1.2 * (clamp(t) - 1) ** 2;

function station(pen, time) { // the wall with the height marks, in the light of a police lamp going round
  pen.fillStyle = gradient(pen, 0, 0, 0, HIGH, '#c81b62', '#8d1466', '#3d0b52'); pen.fillRect(0, 0, WIDE, HIGH);
  pen.fillStyle = roundGradient(pen, 930, 340, 40, 640, 'rgba(255,128,140,0.85)', [0.45, 'rgba(244,56,110,0.42)'], [1, 'rgba(60,4,60,0)']); pen.fillRect(0, 0, WIDE, HIGH);
  const swing = Math.sin(time * 1.5);
  pen.save(); pen.globalCompositeOperation = 'lighter';
  for (const [side, color] of [[1, '40,110,255'], [-1, '255,70,40']]) { const x = 940 + 470 * swing * side; pen.fillStyle = roundGradient(pen, x, 60, 10, 420, `rgba(${color},0.8)`, [0.5, `rgba(${color},0.3)`], [1, `rgba(${color},0)`]); pen.fillRect(0, 0, WIDE, HIGH); }
  pen.restore();
  for (let mark = 0; mark < 9; mark += 1) { const y = 76 + mark * 84; pen.fillStyle = mark % 2 ? 'rgba(255,225,240,0.32)' : 'rgba(255,240,248,0.75)'; pen.fillRect(610, y, 670, mark % 2 ? 4 : 7); }
}

function getaway(pen, time) { // nobody caught it: gold light, and it is raining sushi
  pen.fillStyle = gradient(pen, 0, 0, 0, HIGH, '#7a1fc8', '#4a12a0', '#24085e'); pen.fillRect(0, 0, WIDE, HIGH);
  pen.save(); pen.translate(PHOTO_X, 420); pen.rotate(time * 0.12); pen.fillStyle = roundGradient(pen, 0, 0, 60, 800, '#fff2a8', [0.42, '#ffbe3d'], [0.7, '#ff7a5e'], [1, '#9a2fd0']);
  for (let ray = 0; ray < 12; ray += 1) { const from = (ray * Math.PI) / 6; pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(Math.cos(from) * 1100, Math.sin(from) * 1100); pen.lineTo(Math.cos(from + 0.25) * 1100, Math.sin(from + 0.25) * 1100); pen.closePath(); pen.fill(); }
  pen.restore();
  for (let drop = 0; drop < 12; drop += 1) { const x = 640 + ((drop * 211) % 640); const y = ((time * (150 + (drop % 4) * 34) + drop * 197) % 960) - 80; put(pen, `sushi-${RAIN[drop]}`, x, y, time * (drop % 2 ? 1.1 : -0.9) + drop, 0.62); }
}

function culpritPicture(pen, danger, x, y, time) {
  const nod = Math.sin(time * 4) * 0.05;
  pen.save(); pen.translate(x, y); pen.rotate(nod);
  shine(pen, 0, 0, 170, 'rgba(255,50,20,0.5)');
  if (danger === 'octopus') { putDanger(pen, 'octopus', 0, 0, 0, 0.74, 0.74, { size: 0.74 }); put(pen, 'cap', 0, -84, -0.06, 0.74); } else if (danger === 'swordfish') { putDanger(pen, 'swordfish-up', 0, -236, 0, 0.6, 0.6, { size: 0.6 }); put(pen, 'cap', 0, -176, -0.08, 0.6); } else if (danger === 'bomb') { putDanger(pen, 'bomb', 0, 0, 0, 1.55, 1.55, { size: 0.9 }); put(pen, 'cap', -8, -104, -0.1, 0.72); } else if (danger === 'searchlight') { putDanger(pen, 'copter', 40, 10, -0.06, 0.86, 0.86, { size: 0.86 }); } else if (danger === 'mama') { putDanger(pen, 'mama-awake', 0, 0, 0, 0.36, 0.36, { size: 0.36 }); put(pen, 'mama-teeth-up', 0, 0, 0, 0.36); put(pen, 'mama-teeth-low', 0, 0, 0, 0.36); } else if (danger === 'chef') { putDanger(pen, 'chef-bare', 0, 22, 0, 0.66, 0.66, { size: 0.66 }); put(pen, 'cap', 0, -92, -0.06, 0.78); } else { putDanger(pen, 'snapper-0', 0, 0, 0, 0.56, 0.56, { size: 0.56 }); put(pen, 'cap', 0, -84, -0.08, 0.72); }
  pen.restore();
}

/** A quiet word and the loud one that answers it, never wider than `room`. */
function pair(pen, quiet, loud, color, x, y, { size = 40, room = 556, first = '#a9deff', bold = 0 } = {}) {
  const thin = 0.2 + bold; const fat = 0.23 + bold; const long = (tall) => measure(quiet, tall, thin) + tall * 0.62 + measure(loud, tall * 1.1, fat);
  const tall = Math.min(size, (size * room) / long(size)); const low = y + (size - tall) / 2;
  say(pen, quiet, x, low, tall, first, { weight: first === '#a9deff' ? thin : fat });
  say(pen, loud, x + measure(quiet, tall, thin) + tall * 0.62, low - tall * 0.05, tall * 1.1, color, { weight: fat });
}

/** `age` counts from the moment the picture was taken. */
export function drawGameOver(pen, result, age, time) {
  const { score, best, record, eaten, bestHaul, bestCount, how, by, fresh, lost } = result; const caught = how === 'caught'; const cost = caught && lost > 0 && age > COST_AT;
  if (caught) station(pen, time); else getaway(pen, time);
  const drop = (1 - settle(age / 0.34)) * 240;
  drawCat(pen, PHOTO_X, PHOTO_Y + drop + lifted(fatness(eaten)) * PHOTO_SIZE, PHOTO_SIZE, caught ? { ...FEELINGS.dizzy } : { ...FEELINGS.star, look: [0, 0] }, time, { tilt: Math.sin(time * 1.6) * 0.035, fat: fatness(eaten), hat: hatFor(score) });
  if (!caught) put(pen, 'shades', PHOTO_X, PHOTO_Y - 13 + drop, Math.sin(time * 1.6) * 0.035, 0.97);
  const nosy = settle((age - 3.4) / 0.4); if (caught && nosy > 0) culpritPicture(pen, by, 1252, 920 - 210 * nosy, time); // after a while whoever did it has a look, too, from behind the board
  // the board in its paws: who it is
  const by_ = 668 + drop * 1.4; const rank = rankOf(score); const name = RANKS[rank][1];
  put(pen, 'slate', PHOTO_X, by_, 0.02, 1.16, 1.2);
  pen.save(); pen.translate(PHOTO_X, by_ + 4); pen.rotate(0.02);
  const words = name.split(' '); const tall = Math.min(55, (55 * 360) / Math.max(...words.map((word) => measure(word, 55, 0.26))));
  say(pen, 'YOUR RANK', 0, -86, 34, '#a9deff', { align: 0.5, weight: 0.22 });
  words.forEach((word, line) => say(pen, word, 0, -40 + line * 60, tall, line ? '#ffd84a' : '#ffffff', { align: 0.5, weight: 0.26 }));
  pen.restore();
  put(pen, 'cat-grip', PHOTO_X - 178, by_ - 92, -0.12, 0.74); put(pen, 'cat-grip', PHOTO_X + 178, by_ - 90, 0.12, 0.74);
  // what it came to
  pen.fillStyle = gradient(pen, 0, 0, 660, 0, 'rgba(5,8,44,0.93)', [0.82, 'rgba(5,10,48,0.8)'], [1, 'rgba(5,14,54,0)']); pen.fillRect(0, 0, 664, HIGH);
  const slide = (delay) => (1 - settle((age - delay) / 0.24)) * -640;
  shout(pen, caught ? 'GAME OVER' : 'GOT AWAY!', 316 + slide(0.02), 88, 78, { face: '#ffffff', side: caught ? '#e01230' : '#0a8fd8', turn: -0.025 });
  const count = score * clamp((age - 0.08) / 0.4); const text = commas(count);
  gold(pen, text, 44 + slide(0.05), 230, Math.min(156, (560 * 100) / goldWidth(commas(score), 100)), { align: 0, hop: (index) => Math.max(0, Math.sin(time * 5 - index * 0.6)) * (record ? 9 : 0) });
  const other = Math.floor(Math.max(0, age - 2.6) / 1.9) % 2; // the second line takes turns, so that there is never more to read than this
  if (other) pair(pen, 'BEST YOINK', `+${commas(bestHaul)}`, '#ffd84a', 56, 328, { size: 46 }); else if (record) shout(pen, 'NEW BEST!', 252 + slide(0.1), 352, 64, { face: '#ffe36a', side: '#b85a00', turn: -0.03, grow: 1 + 0.04 * Math.sin(time * 9) }); else say(pen, `BEST ${commas(best)}`, 56 + slide(0.1), 330, 52, '#ffd84a', { weight: 0.21 });
  const next = RANKS[rank + 1];
  if (next) {
    const wide = 530; const from = RANKS[rank][0]; const share = clamp((score - from) / (next[0] - from)) * clamp((age - 0.3) / 0.4); const x = 56 + slide(0.2);
    const had = cost ? share + (clamp((score + lost - from) / (next[0] - from)) - share) * clamp((age - COST_AT) / 0.25) : 0; // in red: how far the haul would have taken it that the last bite took
    for (const [grow, color, long] of [[6, '#0a0530', wide], [0, '#2c3a86', wide], [0, '#ff2f45', wide * had], [0, '#ffc21a', Math.max(36, wide * share)]]) { pen.fillStyle = color; pen.beginPath(); pen.roundRect(x - grow, 520 - grow, long + grow * 2, 36 + grow * 2, 18 + grow); pen.fill(); }
    // One sentence, so that nobody takes the next rank for this one; high and narrow letters, because it is long. Its name comes with its hat.
    pen.save(); pen.translate(x, 430); pen.scale(0.84, 1); pair(pen, commas(next[0] - score), `TO ${other ? next[1] : 'NEXT RANK'}`, '#ffffff', 0, 0, { size: 62, room: (wide + 14) / 0.84, first: '#ffd84a', bold: 0.03 }); pen.restore();
    if (other) { shine(pen, x + wide, 538, 90, 'rgba(120,170,255,0.6)'); drawHat(pen, next[2], x + wide + 2, 540 + Math.sin(time * 3) * 3, 0.5, -0.06 + Math.sin(time * 2.1) * 0.05); } // now and then, the hat that waits at the end of it
  } else { // there is no higher rank than this
    const x = 56 + slide(0.2); say(pen, 'TOP RANK', x, 424, 40, '#a9deff', { weight: 0.21 }); say(pen, 'NOTHING LEFT', x, 472, 60, '#ffffff', { weight: 0.24 }); say(pen, 'TO STEAL!', x, 548, 60, '#ffd84a', { weight: 0.24 });
  }
  const press = Math.max(0, Math.sin(time * 4)) * 5;
  const keyX = 190 + slide(0.1); shine(pen, keyX, 716, 220, 'rgba(255,170,30,0.45)', 1, 0.5); putSign(pen, 'key', keyX, 712 + press, 0, 1.12, 1.03); say(pen, 'SPACE', keyX, 689 + press, 44, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
  const turns = fresh && Math.floor(Math.max(0, age - 2) / 1.3) % 2; // now and then it says why
  if (turns) say(pen, `NEW FLOOR${fresh > 1 ? 'S' : ''}!`, 354, 688, 38, '#6ff2ff', { weight: 0.24 }); else say(pen, 'AGAIN!', 356 + slide(0.1), 682, 60, '#ffffff', { weight: 0.24 });
  // over the photograph: how it ended, and a moment later what the last bite took
  const lift = (1 - settle((age - 0.1) / 0.24)) * -240; const [small, big] = cost ? [40, 66] : [33, 70];
  const [first, last] = cost ? [FATES[by], `${commas(lost)} LOST!`] : caught ? ['CAUGHT BY', `${CULPRITS[by]}!`] : ['NOBODY SAW', 'A THING!'];
  shout(pen, last, 956, 104 + lift, Math.min(big, (big * 500) / measure(last, big, 0.27)), { face: caught ? '#ff5a40' : '#ffe36a', side: caught ? '#7a0420' : '#b85a00', turn: 0.02, grow: cost ? 1 + 0.3 * Math.max(0, 1 - (age - COST_AT) / 0.2) : 1 });
  shout(pen, first, 956, (cost ? 36 : 38) + lift, Math.min(small, (small * 480) / measure(first, small, 0.27)), { face: '#ffffff', side: '#3a1a90', turn: 0.02 });
  // the flash of the camera
  const flash = gently(clamp(1 - age / 0.3), 0.35); if (flash > 0) { pen.save(); pen.globalAlpha = flash; pen.fillStyle = '#ffffff'; pen.fillRect(0, 0, WIDE, HIGH); pen.restore(); }
}
