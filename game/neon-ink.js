// The modelled pictures (art/*.webp, made by the scripts in art/) and the light, lines and bloom painted over them.
let detail = 2; // real pixels for each design unit inside a painted sheet

export function setDetail(pixelsPerUnit) { detail = pixelsPerUnit; }
export function getDetail() { return detail; }

export function newSheet(width, height) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(1, Math.ceil(width));
  sheet.height = Math.max(1, Math.ceil(height));
  return sheet;
}

/**
 * A smooth line through the points. A point written [x, y, 1] is a sharp corner. Closed shapes join their ends.
 */
export function smooth(points, closed = false) {
  const path = new Path2D();
  const count = points.length;
  const at = (index) => (closed ? points[(index + count) % count] : points[Math.min(count - 1, Math.max(0, index))]);
  path.moveTo(points[0][0], points[0][1]);
  const last = closed ? count : count - 1;
  for (let index = 0; index < last; index += 1) {
    const before = at(index - 1);
    const from = at(index);
    const to = at(index + 1);
    const after = at(index + 2);
    const outX = from[2] ? 0 : (to[0] - before[0]) / 6;
    const outY = from[2] ? 0 : (to[1] - before[1]) / 6;
    const inX = to[2] ? 0 : (after[0] - from[0]) / 6;
    const inY = to[2] ? 0 : (after[1] - from[1]) / 6;
    path.bezierCurveTo(from[0] + outX, from[1] + outY, to[0] - inX, to[1] - inY, to[0], to[1]);
  }
  if (closed) path.closePath();
  return path;
}

/** The same smooth line as evenly spaced points: [x, y, angle] every `gap` units. */
export function walk(points, gap = 6) {
  const dense = [];
  const count = points.length;
  const at = (index) => points[Math.min(count - 1, Math.max(0, index))];
  for (let index = 0; index < count - 1; index += 1) {
    const [a, b, c, d] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    const outX = b[2] ? 0 : (c[0] - a[0]) / 6; const outY = b[2] ? 0 : (c[1] - a[1]) / 6;
    const inX = c[2] ? 0 : (d[0] - b[0]) / 6; const inY = c[2] ? 0 : (d[1] - b[1]) / 6;
    for (let step = 0; step < 40; step += 1) {
      const t = step / 40; const u = 1 - t;
      const [w0, w1, w2, w3] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      dense.push([
        w0 * b[0] + w1 * (b[0] + outX) + w2 * (c[0] - inX) + w3 * c[0],
        w0 * b[1] + w1 * (b[1] + outY) + w2 * (c[1] - inY) + w3 * c[1],
      ]);
    }
  }
  dense.push([points[count - 1][0], points[count - 1][1]]);
  const even = [[dense[0][0], dense[0][1]]];
  let need = gap;
  for (let index = 1; index < dense.length; index += 1) {
    let [fromX, fromY] = dense[index - 1];
    const [toX, toY] = dense[index];
    let left = Math.hypot(toX - fromX, toY - fromY);
    while (left >= need) {
      const part = need / left;
      fromX += (toX - fromX) * part; fromY += (toY - fromY) * part;
      even.push([fromX, fromY]);
      left -= need;
      need = gap;
    }
    need -= left;
  }
  for (let index = 0; index < even.length; index += 1) {
    const a = even[Math.max(0, index - 1)]; const b = even[Math.min(even.length - 1, index + 1)];
    even[index].push(Math.atan2(b[1] - a[1], b[0] - a[0]));
  }
  return even;
}

/** A soft round light added to whatever is there; with `how` 'source-over' and a dark colour, a soft shade. */
export function shine(pen, x, y, radius, color, strength = 1, tall = 1, how = 'lighter') {
  const light = pen.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, 'rgba(0,0,0,0)');
  pen.save();
  pen.translate(x, y);
  pen.scale(1, tall);
  pen.globalCompositeOperation = how;
  pen.globalAlpha = strength;
  pen.fillStyle = light;
  pen.fillRect(-radius, -radius, radius * 2, radius * 2);
  pen.restore();
}

export function gradient(pen, x0, y0, x1, y1, ...stops) {
  const paint = pen.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((stop, index) => (Array.isArray(stop) ? paint.addColorStop(stop[0], stop[1]) : paint.addColorStop(index / (stops.length - 1), stop)));
  return paint;
}

export function roundGradient(pen, x, y, inner, outer, ...stops) {
  const paint = pen.createRadialGradient(x, y, inner, x, y, outer);
  stops.forEach((stop, index) => (Array.isArray(stop) ? paint.addColorStop(stop[0], stop[1]) : paint.addColorStop(index / (stops.length - 1), stop)));
  return paint;
}

/** The whole picture's bright places bleed a little light, as neon does in night air. */
export function bloom(pen, canvas, strength = 0.4, soft = 10, small = bloom.small ??= newSheet(1, 1)) {
  const width = Math.round(canvas.width / 4); const height = Math.round(canvas.height / 4);
  if (small.width !== width || small.height !== height) { small.width = width; small.height = height; }
  const tiny = small.getContext('2d');
  tiny.save();
  tiny.globalCompositeOperation = 'copy';
  tiny.filter = `blur(${soft / 4}px) contrast(1.35) brightness(0.92)`;
  tiny.drawImage(canvas, 0, 0, width, height);
  tiny.restore();
  pen.save();
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.globalCompositeOperation = 'screen';
  pen.globalAlpha = strength;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(small, 0, 0, canvas.width, canvas.height);
  pen.restore();
}

// ---- pictures
const pictures = new Map();
let frames = {};

/** Loads every picture in the list; `say(share)` hears how far along it is. */
export async function loadPictures(folder = './art/', say = () => {}) {
  frames = await (await fetch(`${folder}frames.json`)).json();
  const names = Object.keys(frames);
  let done = 0;
  await Promise.all(names.map(async (name) => {
    const image = new Image();
    image.src = `${folder}${name}.webp`;
    await image.decode();
    pictures.set(name, await createImageBitmap(image));
    done += 1;
    say(done / names.length);
  }));
}

export const pictureOf = (name) => pictures.get(name);
export const allPictures = () => [...pictures.keys()];
export const frameOf = (name) => frames[name];

/** Puts a picture with its own origin at (x, y). */
export function put(pen, name, x = 0, y = 0, turn = 0, wide = 1, tall = wide) {
  const image = pictures.get(name);
  if (!image) return;
  const [left, top, width, height] = frames[name];
  pen.save();
  pen.translate(x, y);
  if (turn) pen.rotate(turn);
  if (wide !== 1 || tall !== 1) pen.scale(wide, tall);
  pen.drawImage(image, left, top, width, height);
  pen.restore();
}

// ---- the neon edge: the cat's is cyan, everything that bites burns red, and the signs of the house are pink
const EDGE = 5.5; const GLOW = 26;
const TUBES = { red: ['#ff2010', '#ff3d22', '#ffc2a6'], pink: ['#ff10b0', '#ff2fc4', '#ffd0f2'] }; // the light, the glass, the hot middle
const edges = new Map();

/** The outline of a picture as a burning tube with its light, painted once for the size it is shown at. */
function edgeOf(name, size, tube) {
  const key = `${name} ${size} ${tube}`; if (edges.has(key)) return edges.get(key); const [light, glass, middle] = TUBES[tube];
  const image = pictures.get(name); const [, , width, height] = frames[name]; const real = size * detail; const room = (EDGE + GLOW) * detail;
  const sheet = newSheet(width * real + room * 2, height * real + room * 2); const brush = sheet.getContext('2d');
  const fat = (radius, color) => { // the picture's shape, grown by `radius`, in one colour
    const shape = newSheet(sheet.width, sheet.height); const pen = shape.getContext('2d');
    for (let step = 0; step < 24; step += 1) { const angle = (step / 24) * Math.PI * 2; pen.drawImage(image, room + Math.cos(angle) * radius * detail, room + Math.sin(angle) * radius * detail, width * real, height * real); }
    pen.globalCompositeOperation = 'source-in'; pen.fillStyle = color; pen.fillRect(0, 0, shape.width, shape.height); return shape;
  };
  brush.filter = `blur(${GLOW * 0.4 * detail}px)`; brush.drawImage(fat(EDGE, light), 0, 0); brush.filter = 'none';
  brush.drawImage(fat(EDGE, glass), 0, 0); brush.drawImage(fat(EDGE * 0.66, middle), 0, 0); brush.drawImage(fat(EDGE * 0.24, glass), 0, 0);
  edges.set(key, sheet); return sheet;
}

const shaded = new Map();
/** A picture that sinks into the dark from the height `from` down to `to`, both counted from its middle. */
export function putShaded(pen, name, x, y, turn, wide, tall, [from, to, dark]) {
  const [left, top, width, height] = frames[name]; let sheet = shaded.get(name);
  if (!sheet) {
    const image = pictures.get(name); if (!image) return; sheet = newSheet(image.width, image.height); const brush = sheet.getContext('2d'); const high = image.height / height; brush.drawImage(image, 0, 0); brush.globalCompositeOperation = 'source-atop';
    const shade = brush.createLinearGradient(0, (from - top) * high, 0, (to - top) * high); shade.addColorStop(0, dark.replace(/[\d.]+\)$/, '0)')); shade.addColorStop(1, dark); brush.fillStyle = shade; brush.fillRect(0, 0, sheet.width, sheet.height); shaded.set(name, sheet);
  }
  pen.save(); pen.translate(x, y); pen.rotate(turn); pen.scale(wide, tall); pen.drawImage(sheet, left, top, width, height); pen.restore();
}

const cutouts = new Map(); const RIM = 9;
/** A picture with a dark rim, like something cut out: things that lie close together on something bright stay apart. */
export function putCutout(pen, name, x, y, turn, wide, tall = wide) {
  let sheet = cutouts.get(name); const [left, top, width, height] = frames[name]; const room = RIM + 2;
  if (!sheet) {
    const image = pictures.get(name); if (!image) return; const real = 1.1 * detail; sheet = newSheet((width + room * 2) * real, (height + room * 2) * real); const brush = sheet.getContext('2d');
    for (let step = 0; step < 24; step += 1) { const angle = (step / 24) * Math.PI * 2; brush.drawImage(image, (room + Math.cos(angle) * RIM) * real, (room + Math.sin(angle) * RIM) * real, width * real, height * real); }
    brush.globalCompositeOperation = 'source-in'; brush.fillStyle = '#14062e'; brush.fillRect(0, 0, sheet.width, sheet.height); cutouts.set(name, sheet);
  }
  pen.save(); pen.translate(x, y); pen.rotate(turn); pen.scale(wide, tall); pen.drawImage(sheet, left - room, top - room, width + room * 2, height + room * 2); pen.restore();
  put(pen, name, x, y, turn, wide, tall);
}

/** A picture with a burning edge, most of all something that bites: `size` is how big it is usually shown, `hot` how brightly the edge burns. */
export function putDanger(pen, name, x, y, turn, wide, tall = wide, { size = 0.5, hot = 1, tube = 'red' } = {}) {
  if (hot > 0 && pictures.has(name)) {
    const sheet = edgeOf(name, size, tube); const [left, top, width, height] = frames[name]; const room = (EDGE + GLOW) / size;
    pen.save(); pen.translate(x, y); if (turn) pen.rotate(turn); pen.scale(wide, tall); pen.globalAlpha *= hot;
    pen.drawImage(sheet, left - room, top - room, width + room * 2, height + room * 2); pen.restore();
  }
  put(pen, name, x, y, turn, wide, tall);
}
/** A sign of the house, or the key that starts everything, in its pink tube. */
export const putSign = (pen, name, x, y, turn, wide, tall = wide) => putDanger(pen, name, x, y, turn, wide, tall, { size: 1, tube: 'pink' });
