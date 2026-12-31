// The title is the game in one picture: Mama's jaws are closing, the first tooth has struck sparks from the paw, and the cat,
// screaming, pulls a piece of salmon from between them with an arm as long as the picture. Pressing the key lets go: the arm
// snaps home with the sushi, she bites on nothing, and that was the player's first yoink.
import { RUN_SECONDS } from './last-10-seconds-pay-double.js';
import { HIGH, PAW_HOME, WIDE } from './sushi-bar.js';
import { PLACES, drawCounter, drawTower } from './8-floors-from-sushi-bar-to-golden-vault.js';
import { armLine, drawArm, drawPaw } from './the-arm.js';
import { CAT_AT, CAT_SIZE, GRIP_AT, GRIP_SIZE, drawRiders, lightTheWall } from './play-screen.js';
import { FEELINGS, drawCat } from './cat.js';
import { gradient, put, putDanger, putSign, roundGradient, shine } from './neon-ink.js';
import { measure, say } from './labels.js';
import { drawPoster } from './wanted-poster.js';
import { LEVELS } from './5-levels-each-faster-new-dangers.js';

/** Seconds from the key to the first moment of play. */
export const START_SECONDS = 0.62;
const GULP_AT = 0.14; const BITE_AT = 0.15; const FALL_AT = 0.27;

/** Every letter hangs from its own nail: name, middle, turn, size. */
const SIGN = [['letter-y', 114, 170, -0.07, 0.717], ['letter-o', 242, 165, 0.1, 0.732], ['letter-i', 373, 149, 0.05, 0.717], ['letter-n', 482, 136, -0.03, 0.717], ['letter-k', 614, 131, 0.05, 0.717], ['letter-bang', 712, 118, 0.13, 0.717]];
/** The whole rule: how high, how big, what. */
const RULE = [[263, 37, [['HOLD TO STEAL SUSHI', '#ffffff']]], [312, 32.5, [['LET GO BEFORE', '#ffd84a'], ['MAMA BITES!', '#ff765a']]]];
const FACTS = [[RUN_SECONDS, 'SECONDS'], [LEVELS.length, 'LEVELS']];
/** Where the middle of the cat's head is in the picture, and how large it is there; and where its other end has got to. */
const CAT = [262, 556, 0.784]; const PAW = [856, 461]; const KEY = [812, 734];

const ease = (t) => t * t * (3 - 2 * t);
const clamp = (t) => Math.min(1, Math.max(0, t));

/** Rays out of her mouth: hot pink behind the blue one, electric blue behind the red one. */
const THROAT = [985, 420];
function drawRays(pen, time) {
  pen.fillStyle = gradient(pen, 120, 0, WIDE, 0, 'rgba(255,50,170,0.75)', 'rgba(170,40,230,0.55)', 'rgba(0,190,255,0.75)');
  for (let ray = 0; ray < 18; ray += 1) {
    const from = (ray * Math.PI) / 9 + time * 0.04 + 0.06; pen.beginPath(); pen.moveTo(...THROAT);
    for (const angle of [from, from + 0.17]) pen.lineTo(THROAT[0] + Math.cos(angle) * 1400, THROAT[1] + Math.sin(angle) * 1400);
    pen.closePath(); pen.fill();
  }
}

/** It is dark in there: what lies between the teeth stands out from them. */
function drawDark(pen, x, y) {
  pen.save(); pen.translate(x, y); pen.rotate(0.12); pen.scale(1, 0.72); pen.fillStyle = roundGradient(pen, 0, 0, 60, 236, 'rgba(34,0,26,0.56)', [0.55, 'rgba(34,0,26,0.44)'], [1, 'rgba(34,0,26,0)']); pen.fillRect(-236, -236, 472, 472); pen.restore();
}

/** The air it tears on its way out: where each line begins, how long it is and how thick. */
const TORN = [[1104, 380, 96, 9], [1138, 412, 124, 13], [1152, 452, 120, 11], [1160, 494, 104, 15], [1150, 540, 110, 10], [1130, 584, 96, 13]];
function drawTorn(pen) {
  for (const [x, y, long, thick] of TORN) {
    pen.save(); pen.translate(x, y); pen.rotate(-0.46); pen.fillStyle = gradient(pen, 0, 0, long, 0, 'rgba(255,255,255,0)', [0.12, 'rgba(255,250,245,0.95)'], [0.45, 'rgba(255,190,215,0.6)'], [1, 'rgba(255,120,190,0)']);
    pen.beginPath(); pen.moveTo(0, 0); pen.quadraticCurveTo(long * 0.16, -thick / 2, long, 0); pen.quadraticCurveTo(long * 0.16, thick / 2, 0, 0); pen.fill(); pen.restore();
  }
}

/** Tooth and paw have just met. */
function drawClash(pen, x, y, time) {
  shine(pen, x, y, 130, 'rgba(255,220,120,1)', 0.9); pen.save(); pen.translate(x, y); pen.rotate(0.16 + Math.sin(time * 7) * 0.05); const beat = 76 * (1 + 0.06 * Math.sin(time * 19));
  for (const [size, color] of [[1.16, '#ff7a2a'], [1, '#ffe14a'], [0.62, '#ffffff']]) {
    pen.fillStyle = color; pen.beginPath();
    for (let point = 0; point < 20; point += 1) { const angle = (point * Math.PI) / 10; const far = size * beat * (point % 2 ? 0.52 : 0.84 + 0.08 * ((point * 7) % 5)); pen.lineTo(Math.cos(angle) * far, Math.sin(angle) * far); }
    pen.closePath(); pen.fill();
  }
  pen.restore();
}

/** `gone` is how long ago the key went down; below zero the title is waiting. */
export function drawTitle(pen, { time, gone = -1, best = 0, belts, run, sound = true }) {
  const waiting = gone < 0; const place = PLACES.bar; const go = clamp(gone / START_SECONDS); const left = waiting ? 1 : 1 - ease(clamp((gone - 0.12) / 0.4));
  if (!waiting) { // the room in which it is about to begin
    drawTower(pen, place, { belts, time, since: 0, dim: place.dark, arrows: 1 - left });
    if (run) { pen.save(); pen.globalAlpha = go; drawRiders(pen, run, { time }); pen.restore(); }
    lightTheWall(pen, CAT_AT[0], CAT_AT[1], 370, 0.8);
  }
  if (left > 0) { pen.save(); pen.globalAlpha = left; put(pen, 'title-bar', Math.sin(time * 0.23) * 14, 0); pen.fillStyle = 'rgba(12,2,44,0.42)'; pen.fillRect(0, 0, WIDE, HIGH); drawRays(pen, time); pen.restore(); }

  // her jaws tremble, a hair away; then she bites, and falls out of the picture with the taste of nothing
  const strain = waiting ? 1 : 0; const lean = waiting ? Math.sin(time * 1.5) * 5 : 0; const sink = Math.max(0, gone - FALL_AT); const jolt = gone >= BITE_AT ? Math.max(0, 1 - (gone - BITE_AT) / 0.12) : 0;
  const mx = lean + Math.sin(time * 47) * 1.3 * strain - jolt * 14; const my = lean * 0.6 + Math.cos(time * 41) * 1.1 * strain + jolt * 18 + sink * sink * 6200;
  if (my < 820) putDanger(pen, gone >= BITE_AT ? 'title-mama-shut' : 'title-mama', mx, my, 0, 1, 1, { size: 1 });
  if (gone < BITE_AT) drawDark(pen, 1048 + mx, 478 + my);
  if (jolt > 0) shine(pen, 985, 440, 460, 'rgba(255,226,200,0.9)', jolt);
  if (waiting) { pen.save(); pen.translate(mx, my); drawTorn(pen); drawClash(pen, 858, 398, time); put(pen, 'title-arm'); pen.restore(); }

  for (const [index, [name, x, y, turn, size]] of SIGN.entries()) {
    const late = Math.max(0, gone - 0.03 * index); const fall = 2600 * late * late - 260 * late; if (fall > 900) continue;
    shine(pen, x, y + fall, 145, 'rgba(255,30,190,0.4)'); putSign(pen, name, x, y + fall + (waiting ? Math.sin(time * 1.7 + index * 1.1) * 3 : 0), turn + late * (index % 2 ? 2.4 : -2.2), size);
  }

  if (left > 0) shine(pen, CAT[0], CAT[1] + 28, 400, 'rgba(236,40,200,1)', 0.75 * left);
  if (waiting) {
    const glance = Math.sin(time * 0.9 + 2.2) > 0.6; putDanger(pen, glance ? 'title-cat-eyes' : 'title-cat', Math.sin(time * 33) * 1.6, Math.cos(time * 29) * 1.4 - Math.sin(time * 1.5) * 3, 0, 1, 1, { size: 1, tube: 'cyan' }); // now and then a glance at whoever is watching
  } else { // the arm draws together at both ends: the salmon comes to the cat, and the cat flies to its place at the bar
    const jump = ease(clamp(gone / 0.44)); const between = (from, to) => from + (to - from) * jump; const cx = between(CAT[0], CAT_AT[0]); const cy = between(CAT[1], CAT_AT[1]) - Math.sin(Math.PI * clamp((jump - 0.15) / 0.85)) * 140; const size = between(CAT[2], CAT_SIZE);
    if (gone < GULP_AT) {
      const pull = ease(gone / GULP_AT); const grown = size / CAT[2]; pen.save(); pen.beginPath(); pen.rect(cx, 0, WIDE - cx, HIGH); pen.clip(); put(pen, 'title-arm', (cx + 60 - PAW[0]) * pull, (cy + 120 - PAW[1]) * pull); pen.restore();
      pen.save(); pen.translate(cx, cy); pen.rotate(0.3 * jump); pen.scale(grown, grown); put(pen, 'title-cat', -CAT[0], -CAT[1]); pen.restore();
    } else {
      const line = gone > 0.34 ? armLine(PAW_HOME + 60 * (1 - clamp((gone - 0.34) / 0.16))) : null; if (line) drawArm(pen, line);
      drawCat(pen, cx, cy, size, { ...FEELINGS.full, look: [0.4, 0.4], dry: true }, time, { tilt: 0.3 * Math.sin(Math.PI * jump) });
      if (line) drawPaw(pen, line, { size: 1.05, grab: 1 });
    }
    pen.save(); pen.translate(0, 90 * (1 - jump)); drawCounter(pen, place); put(pen, 'cat-grip', GRIP_AT[0], GRIP_AT[1], 0, GRIP_SIZE); pen.restore();
  }

  if (left > 0) {
    const slide = (1 - left) * -720; const drop = (1 - left) * 170; const press = waiting ? Math.max(0, Math.sin(time * 4)) * 5 : 9; const [keyX, keyY] = [KEY[0], KEY[1] + drop];
    if (best) { pen.save(); pen.translate(614, 366 + drop * 4); pen.scale(0.56, 0.56); drawPoster(pen, best, 0, 0, time); pen.restore(); } // whoever has been here before is wanted
    for (const [y, size, words] of RULE) { let at = 40 + slide; for (const [text, color] of words) { say(pen, text, at, y, size, color, { weight: 0.24 }); at += measure(text, size, 0.24) + size * 0.58; } }
    shine(pen, keyX, keyY + 10, 240, 'rgba(255,170,30,0.4)', 1, 0.5); putSign(pen, 'key', keyX, keyY + press, 0, 1.4, 0.88); say(pen, 'PRESS SPACE', keyX, keyY - 18 + press, 35.4, '#3a1238', { align: 0.5, thicker: 0, weight: 0.25 });
    const step = sound ? 43 : 37; let y = (sound ? 704 : 684) + drop; for (const [count, what] of FACTS) { say(pen, `${count}`, 1022, y, 31, '#ffd84a', { weight: 0.25 }); say(pen, what, 1032 + measure(`${count}`, 31, 0.25), y, 31, '#ffffff', { weight: 0.23 }); y += step; }
    if (!sound) say(pen, 'SOUND OFF: M', 1022, y + 3, 23, '#aeb8f4');
  }
  return go;
}
