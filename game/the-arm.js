// The long arm: one slice of the modelled arm, laid along a bending line hundreds of times.
import { ARM_Y, BELT_RIGHT, PAW_HOME } from './sushi-bar.js';
import { frameOf, newSheet, pictureOf, putDanger, shine, smooth, walk } from './neon-ink.js';

let slice = null;
/** The colours across the arm, one picture column wide. */
function armSlice() {
  if (slice) return slice;
  const image = pictureOf('cat-arm');
  slice = newSheet(4, image.height);
  slice.getContext('2d').drawImage(image, image.width / 2 - 2, 0, 4, image.height, 0, 0, 4, image.height);
  return slice;
}

const SHOULDER = [[982, 830], [962, 712], [926, 622]];
const ELBOW = BELT_RIGHT - 14; // from here on it lies flat across the belts

/** The line of the arm for a paw at x: up from behind the counter, then out along the belts. */
export function armLine(paw, { sag = 0, wave = 0, time = 0, lift = 0 } = {}) {
  const points = SHOULDER.map((point) => point.slice());
  if (paw > ELBOW - 6) {
    points.push([Math.max(ELBOW + 58, paw + 10), ARM_Y + 90 - lift * 0.4], [paw, ARM_Y + 6 - lift]);
  } else {
    points.push([ELBOW + 58, ARM_Y + 62], [ELBOW - 14, ARM_Y + 6]);
    const bend = ELBOW - 14;
    const long = bend - paw; const count = Math.max(1, Math.round(long / 90));
    for (let index = 1; index <= count; index += 1) {
      const t = index / count;
      points.push([bend - long * t, ARM_Y + Math.sin(Math.PI * t) * sag + Math.sin(t * 9 - time * 30) * wave * (1 - t * 0.6)]);
    }
  }
  return walk(points, 4);
}

const CYAN = [65, 243, 255]; const RED = [255, 52, 30]; const GOLD = [255, 216, 74];
const HALF = 36; // from the middle of the arm to the outside of its neon edge

/** `hot` lists where something is about to strike, and how nearly: there the arm's own light turns from cyan to red, and to gold when it is time to let go. */
export function drawArm(pen, line, wide = 1, hot = [], light = 1) {
  const sheet = armSlice(); const high = frameOf('cat-arm')[3] * wide;
  const heatAt = (x) => { let most = 0; let color = RED; for (const spot of hot) { const near = 1 - Math.abs(x - spot.x) / (spot.half * (spot.golden ? 1.3 : 1)); const heat = spot.heat * Math.min(1, near * 2.2); if (heat > most) { most = heat; color = spot.golden ? GOLD : RED; } } return [most, color]; };
  pen.save();
  // light spilling off the neon edge
  pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round'; pen.lineJoin = 'round';
  pen.beginPath(); line.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  for (let step = 0; step < 12; step += 1) { pen.strokeStyle = `rgba(40,190,255,${(0.012 + step * 0.0042) * light})`; pen.lineWidth = (118 - step * 4.6) * wide; pen.stroke(); }
  pen.restore();
  for (const { x, heat, half, golden } of hot) if (heat > 0.02) shine(pen, x, armHeightAt(line, x), half * (golden ? 2.1 : 1.7), golden ? 'rgba(255,196,40,0.95)' : 'rgba(255,44,20,0.95)', heat, 0.8);
  for (const [x, y, angle] of line) {
    const [heat, color] = heatAt(x); const warm = Math.min(1, Math.max(0, (heat - 0.12) / 0.3)); const tint = CYAN.map((part, index) => Math.round(part + (color[index] - part) * warm));
    pen.save(); pen.translate(x, y); pen.rotate(angle + Math.PI); pen.fillStyle = `rgb(${tint})`; pen.fillRect(-3.6, -HALF * wide, 7.2, HALF * 2 * wide); pen.restore();
  }
  for (const [x, y, angle] of line) {
    pen.save(); pen.translate(x, y); pen.rotate(angle + Math.PI);
    pen.drawImage(sheet, 1, 0, 2, sheet.height, -3.4, -high / 2, 6.8, high);
    pen.restore();
  }
  drawStripes(pen, line, high * 0.47);
}

const FROM_PAW = 24; const APART = 17; // counted in the 4-pixel steps of the line, so that the stripes go out with the paw
/** The same tabby stripes as on the forehead: whose arm it is has to be plain however long it gets. */
function drawStripes(pen, line, half) {
  pen.fillStyle = 'rgba(150,160,255,0.8)';
  for (let index = line.length - 1 - FROM_PAW; index > 0; index -= APART) {
    const [x, y, angle] = line[index]; pen.save(); pen.translate(x, y); pen.rotate(angle + Math.PI);
    pen.beginPath(); pen.moveTo(-10, -half * 0.97); pen.quadraticCurveTo(3, -half * 0.3, -2, half * 0.55); pen.quadraticCurveTo(14, -half * 0.2, 11, -half * 0.97); pen.closePath(); pen.fill(); pen.restore();
  }
}

/** Darkness behind the arm and its load, so that they stand out from a face that fills the room. None of it falls on the cat. */
export function shadeUnderArm(pen, line, strength) {
  pen.save(); pen.beginPath(); pen.rect(-60, -60, BELT_RIGHT + 66, 940); pen.clip(); pen.lineCap = 'round'; pen.lineJoin = 'round'; pen.strokeStyle = `rgba(22,0,42,${0.034 * strength})`;
  pen.beginPath(); line.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  for (let step = 0; step < 18; step += 1) { pen.lineWidth = 196 - step * 7; pen.stroke(); }
  pen.restore();
}

/** The height of the arm at x, for things that ride on it. */
export function armHeightAt(line, x) {
  let best = line[line.length - 1]; let near = Infinity;
  for (let index = line.length - 1; index >= 0; index -= 1) {
    const away = Math.abs(line[index][0] - x);
    if (away < near) { near = away; best = line[index]; } else if (near < 6 && away > 40) break;
  }
  return best[1];
}

/** `lit` is how much it glows in the dark, in the colour of the arm's own edge. */
export function drawPaw(pen, line, { grab = 0, size = 1, lit = 0 } = {}) {
  const [x, y] = line[line.length - 1]; const [bx, by] = line[Math.max(0, line.length - 8)];
  const turn = Math.atan2(by - y, bx - x);
  putDanger(pen, 'cat-paw-left', x - 8, y, turn * 0.8, size * (1 - grab * 0.14), size * (1 + grab * 0.06), { size: 1, hot: lit, tube: 'cyan' });
}
/** Gold fire round the paw for as long as close call follows close call: every one more makes it taller. `drift` is how far it is blown aside. */
export function drawFire(pen, line, heat, time, drift = 0) {
  if (heat < 0.03) return;
  const [x, y] = line[line.length - 1]; const tall = 34 + 30 * heat; const TONGUES = 9;
  pen.save(); pen.translate(x - 8, y); pen.globalAlpha *= Math.min(1, heat * 1.6);
  shine(pen, 0, -30, 170 + 26 * heat, 'rgba(255,186,40,0.85)');
  for (const [color, size, late] of [['#ff9a12', 1, 0], ['#ffcf38', 0.86, 1.7], ['#fff6c4', 0.7, 3.1]]) {
    const edge = [];
    for (let index = 0; index < TONGUES * 2; index += 1) {
      const angle = Math.PI / 2 + (index * Math.PI) / TONGUES; const up = Math.max(0, -Math.sin(angle) + 0.25); const flick = 0.62 + 0.38 * Math.sin(time * (15 + (index % 5) * 2.3) + index * 2.4 + late);
      const far = (index % 2 ? 112 + tall * up * 1.7 * flick : 104 - 6 * up) * size; const blown = drift * (0.5 + up) + Math.sin(time * 9 + index * 1.3 + late) * 10 * up;
      edge.push(index % 2 ? [Math.cos(angle) * far * 0.94 + blown, Math.sin(angle) * far, 1] : [Math.cos(angle) * far, Math.sin(angle) * far]);
    }
    pen.fillStyle = color; pen.fill(smooth(edge, true));
  }
  pen.restore();
}
export { PAW_HOME };
