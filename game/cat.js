// The thief, put together from its modelled parts: any ears, any eyes, any mouth, and pupils that go where they are told.
import { frameOf, newSheet, pictureOf, put, putDanger, smooth } from './neon-ink.js';

const TAU = Math.PI * 2;
export const CAT_LIGHT = '#41f3ff';
const EYES = [[-100, -18], [100, -18]];
const [EYE_WIDE, EYE_TALL] = [95, 104];

/** What a face is made of. Leave out what should stay calm. */
export const CALM = { ears: 'up', eyes: 'open', mouth: 'smirk', look: [0, 0], pupil: 1, lid: 0, lidTilt: 0, brow: 0, browTilt: 0, cheeks: 0, squint: 0, sweat: 0, blink: 0 };

function neonLine(pen, path, width, color, strength = 1) {
  pen.save();
  pen.lineCap = 'round'; pen.lineJoin = 'round';
  pen.globalCompositeOperation = 'lighter';
  pen.strokeStyle = color; for (let step = 0; step < 12; step += 1) { pen.globalAlpha = (0.012 + step * 0.0055) * strength; pen.lineWidth = width * (4.4 - step * 0.28); pen.stroke(path); }
  pen.globalCompositeOperation = 'source-over';
  pen.globalAlpha = 1; pen.lineWidth = width; pen.stroke(path);
  pen.globalAlpha = 0.85; pen.strokeStyle = '#ffffff'; pen.lineWidth = width * 0.34; pen.stroke(path);
  pen.restore();
}

function drawEye(pen, side, face, time) {
  const [x, y] = EYES[side];
  if (face.eyes === 'joy' || face.eyes === 'dizzy') { put(pen, `cat-eye-${face.eyes}`, x, y, face.eyes === 'dizzy' ? time * (side ? 5 : -5) : 0); return; }
  const open = Math.max(0.06, 1 - face.blink);
  const tall = open * (1 - face.squint * 0.3);
  put(pen, 'cat-eye', x, y, 0, 1, tall);
  pen.save();
  pen.translate(x, y); pen.scale(1, tall);
  pen.beginPath(); pen.ellipse(0, 0, EYE_WIDE - 2, EYE_TALL - 2, 0, 0, TAU); pen.clip();
  const reach = 1 - 0.32 * Math.min(1.4, face.pupil);
  const px = face.look[0] * EYE_WIDE * reach * 0.78; const py = face.look[1] * EYE_TALL * reach * 0.72;
  if (face.eyes === 'star') put(pen, 'cat-eye-star', px * 0.4, py * 0.4, Math.sin(time * 6) * 0.12, 1 + 0.08 * Math.sin(time * 11));
  else put(pen, 'cat-pupil', px, py, 0, face.pupil, face.pupil);
  if (face.lid > 0) { // the upper lid comes down like a shutter
    const down = -EYE_TALL + face.lid * EYE_TALL * 2; const lean = (side ? 1 : -1) * face.lidTilt * 60;
    const lid = new Path2D(); lid.moveTo(-130, -140); lid.lineTo(130, -140); lid.lineTo(130, down - lean); lid.quadraticCurveTo(0, down + 20, -130, down + lean); lid.closePath();
    pen.fillStyle = '#080420'; pen.save(); pen.translate(0, 12); pen.fill(lid); pen.restore();
    const paint = pen.createLinearGradient(0, -110, 0, 60); paint.addColorStop(0, '#2b2199'); paint.addColorStop(1, '#19126a'); pen.fillStyle = paint; pen.fill(lid);
    pen.strokeStyle = '#4a48e0'; pen.lineWidth = 4; pen.stroke(lid);
  }
  pen.restore();
}

function drawBrow(pen, side, face) {
  const out = side ? 1 : -1; const lift = -140 - face.brow * 34; const tilt = face.browTilt * 34;
  const line = smooth([[out * 34, lift + 8 - tilt], [out * 104, lift - 18], [out * 176, lift + 14 + tilt]]);
  neonLine(pen, line, 14, CAT_LIGHT);
}

function drawWhiskers(pen, face, time, fat) {
  for (const out of [-1, 1]) for (let index = 0; index < 3; index += 1) {
    const y = 60 + index * 22; const drop = [-26, 4, 36][index] + Math.sin(time * 7 + index + out) * 3 - face.brow * 6;
    const far = fat * 128; const line = new Path2D(); line.moveTo(out * (150 + far), y); line.quadraticCurveTo(out * (236 + far), y + drop * 0.35, out * (312 + far), y + drop);
    pen.save(); pen.lineCap = 'round'; pen.strokeStyle = CAT_LIGHT; pen.globalAlpha = 0.95; pen.lineWidth = 4.5; pen.stroke(line); pen.restore();
  }
}

export function drop(pen, x, y, size, turn = 0) {
  pen.save(); pen.translate(x, y); pen.rotate(turn); pen.scale(size, size);
  const shape = smooth([[0, -34, 1], [18, 4], [0, 23], [-18, 4]], true);
  pen.lineWidth = 7; pen.lineJoin = 'round'; pen.strokeStyle = '#0a0530'; pen.stroke(shape);
  const water = pen.createLinearGradient(-14, -30, 14, 22); water.addColorStop(0, '#ffffff'); water.addColorStop(0.5, '#b8f2ff'); water.addColorStop(1, '#52c8ff');
  pen.fillStyle = water; pen.fill(shape);
  pen.fillStyle = '#ffffff'; pen.beginPath(); pen.ellipse(-6, 6, 4, 7, 0.4, 0, TAU); pen.fill();
  pen.restore();
}

const FATTEST = 1.62; const fatHeads = new Map();
/** The head with its cheeks filled out: row by row, the lower the wider. Ears and eyes stay what they were. */
function putHead(pen, name, fat) {
  const level = Math.round(fat * 40); if (!level) { put(pen, name); return; }
  const image = pictureOf(name); const [left, top, width, height] = frameOf(name); const dots = image.height / height;
  let head = fatHeads.get(name); if (!head) { head = { level: 0, sheet: newSheet(image.width * FATTEST, image.height) }; fatHeads.set(name, head); }
  if (head.level !== level) { // painted anew only when it has put on weight
    head.level = level; const brush = head.sheet.getContext('2d'); brush.clearRect(0, 0, head.sheet.width, head.sheet.height); brush.imageSmoothingQuality = 'high';
    for (let row = 0; row < image.height; row += 1) {
      const t = Math.min(1, Math.max(0, (top + row / dots + 150) / 230)); const wide = image.width * (1 + (FATTEST - 1) * (level / 40) * t * t * (3 - 2 * t));
      brush.drawImage(image, 0, row, image.width, 1, (head.sheet.width - wide) / 2, row, wide, 1);
    }
  }
  pen.drawImage(head.sheet, (left + width / 2) - (width * FATTEST) / 2, top, width * FATTEST, height);
}

/** The belly lifts the chin by so much. */
export const lifted = (fat) => fat * 62;

/** A hat by itself, (x, y) its middle. The pictures have it where it belongs on a head. */
export const drawHat = (pen, hat, x, y, size, turn = 0) => { pen.save(); pen.translate(x, y); pen.rotate(turn); put(pen, `hat-${hat}`, 0, 222 * size, 0, size); pen.restore(); };

/** Head and body. (x, y) is the middle of the head; size 1 is a head about 480 wide. `air` is how far the hat is off the head, `flip` how far it has turned there. */
const SCREAM = 1.1; // that one was painted smaller than the others, and with its hair on end it is wider
export function drawCat(pen, x, y, size, feeling, time, { tilt = 0, wide = 1, tall = 1, body = true, lean = 0, fat = 0, hat = '', air = 0, flip = 0 } = {}) {
  const face = { ...CALM, ...feeling };
  if (face.scream) { // the face of the title, every hair on end, all in one picture
    pen.save(); pen.translate(x + Math.sin(time * 61) * 2, y + Math.cos(time * 53) * 2); pen.scale(size, size); pen.rotate(tilt); pen.scale(wide * (1 + fat * 0.3), tall);
    putDanger(pen, 'cat-scream', 22, 0, 0, SCREAM, SCREAM, { size: 0.8, tube: 'cyan' }); if (hat) drawHat(pen, hat, 22, -222 - air, 1, flip); pen.restore(); return;
  }
  pen.save();
  pen.translate(x, y); pen.scale(size, size);
  if (body) put(pen, 'cat-body', 0, fat * -66, 0, 1 + (1 - tall) * 0.3 + face.cheeks * 0.05 + fat * 0.85, 1 + fat * 0.14);
  pen.translate(lean, 130 - lifted(fat)); pen.rotate(tilt); pen.scale(wide, tall); pen.translate(0, -130);
  drawWhiskers(pen, face, time, fat);
  putHead(pen, `cat-head-${face.ears}`, fat); if (hat) drawHat(pen, hat, 0, -222 - air, 1, flip);
  if (face.mouth) put(pen, `cat-mouth-${face.mouth}`);
  drawEye(pen, 0, face, time); drawEye(pen, 1, face, time);
  if (face.eyes !== 'joy') { drawBrow(pen, 0, face); drawBrow(pen, 1, face); }
  if (face.sweat > 0) {
    const slide = (time * 1.3) % 1;
    if (!face.dry) drop(pen, -262 - slide * 12, -96 + slide * 46, 0.9 * Math.min(1, face.sweat * 1.4), -0.5);
  }
  pen.restore();
}

/** All that sushi has to go somewhere: 0 is a hungry cat, 1 a round one. */
export const fatness = (eaten) => 1 - Math.exp(-eaten / 60);

/** Ready-made feelings. */
export const FEELINGS = {
  calm: {},
  hunting: { mouth: 'smirk', pupil: 1.18, brow: 0.1, browTilt: -0.55 },
  greedy: { mouth: 'greedy', pupil: 1.42, brow: 0.7, browTilt: 0.25 },
  alarmed: { ears: 'back', mouth: 'teeth', pupil: 0.82, brow: 0.6, browTilt: 0.8, sweat: 1 },
  terror: { scream: true },
  fire: { ears: 'back', mouth: 'scream', pupil: 0.62, brow: 0.8, browTilt: -0.95, cheeks: 1 },
  gulp: { mouth: 'scream', pupil: 1.5, brow: 0.8, browTilt: 0.2 },
  full: { mouth: 'full', eyes: 'joy', cheeks: 1 },
  happy: { mouth: 'happy', eyes: 'joy' },
  star: { mouth: 'happy', eyes: 'star', brow: 0.6 },
  dizzy: { ears: 'limp', eyes: 'dizzy', mouth: 'sad', brow: 0.3, browTilt: 0.9 },
  burp: { mouth: 'oh', eyes: 'joy', cheeks: 0.6 },
  innocent: { mouth: 'oh', lid: 0.18, pupil: 0.8, brow: 1, browTilt: 0.5 },
  relief: { mouth: 'oh', lid: 0.4, lidTilt: 0.35, pupil: 1.0, brow: 0.2, browTilt: 0.7, sweat: 0.5 },
};
