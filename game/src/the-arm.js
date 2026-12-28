// The long arm: one slice of the modelled arm, laid along a bending line hundreds of times.
import { ARM_Y, PAW_HOME } from './sushi-bar.js';
import { pictureOf, frameOf, put } from './pictures.js';
import { newSheet, walk } from './ink.js';

let slice = null;
/** The colours across the arm, one picture column wide. */
function armSlice() {
  if (slice) return slice;
  const image = pictureOf('cat-arm');
  slice = newSheet(4, image.height);
  slice.getContext('2d').drawImage(image, image.width / 2 - 2, 0, 4, image.height, 0, 0, 4, image.height);
  return slice;
}

const SHOULDER = [[930, 830], [904, 700], [866, 600]];

/** The line of the arm for a paw at x: up from behind the counter, then out along the belts. */
export function armLine(paw, { sag = 0, wave = 0, time = 0, lift = 0 } = {}) {
  const points = SHOULDER.map((point) => point.slice());
  if (paw > 730) {
    points.push([Math.max(812, paw + 16), ARM_Y + 84 - lift * 0.4], [paw, ARM_Y + 6 - lift]);
  } else {
    points.push([808, ARM_Y + 58], [736, ARM_Y + 6]);
    const long = 736 - paw; const count = Math.max(1, Math.round(long / 90));
    for (let index = 1; index <= count; index += 1) {
      const t = index / count;
      points.push([736 - long * t, ARM_Y + Math.sin(Math.PI * t) * sag + Math.sin(t * 9 - time * 30) * wave * (1 - t * 0.6)]);
    }
  }
  return walk(points, 4);
}

export function drawArm(pen, line, wide = 1) {
  const sheet = armSlice(); const high = frameOf('cat-arm')[3] * wide;
  pen.save();
  // light spilling off the neon edge
  pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round'; pen.lineJoin = 'round';
  pen.beginPath(); line.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  for (let step = 0; step < 12; step += 1) { pen.strokeStyle = `rgba(40,190,255,${0.008 + step * 0.0028})`; pen.lineWidth = (112 - step * 4.4) * wide; pen.stroke(); }
  pen.restore();
  for (const [x, y, angle] of line) {
    pen.save(); pen.translate(x, y); pen.rotate(angle + Math.PI);
    pen.drawImage(sheet, 1, 0, 2, sheet.height, -3.4, -high / 2, 6.8, high);
    pen.restore();
  }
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

export function drawPaw(pen, line, { grab = 0, hurt = false, size = 1 } = {}) {
  const [x, y] = line[line.length - 1]; const [bx, by] = line[Math.max(0, line.length - 8)];
  const turn = Math.atan2(by - y, bx - x);
  put(pen, hurt ? 'cat-paw-hurt' : 'cat-paw-left', x - 8, y, turn * 0.8, size * (1 - grab * 0.14), size * (1 + grab * 0.06));
}
export { PAW_HOME };
