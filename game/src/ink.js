// Paints flat shapes into lit cartoon parts. A part is drawn once into a sheet of its own, given a soft shade on the
// side away from the light, a bright rim, a dark outline and a glow, and from then on it is only moved about: that is
// how a picture with this much light in it still runs at 60 frames a second.

let detail = 2; // real pixels for each design unit inside a painted sheet

export function setDetail(pixelsPerUnit) { detail = pixelsPerUnit; }
export function getDetail() { return detail; }

export function newSheet(width, height) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(1, Math.ceil(width));
  sheet.height = Math.max(1, Math.ceil(height));
  return sheet;
}

/** Draws into a sheet covering box = [x, y, width, height] (design units) and dresses it with the looks, in order. */
export function paintPart(box, draw, ...looks) {
  const [x, y, width, height] = box;
  let sheet = newSheet(width * detail, height * detail);
  const pen = sheet.getContext('2d');
  pen.setTransform(detail, 0, 0, detail, -x * detail, -y * detail);
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  draw(pen);
  for (const look of looks) sheet = look(sheet);
  return { sheet, x, y, width, height };
}

/** Puts a painted part on the picture, turned and stretched about its own origin. */
export function putPart(pen, part, x = 0, y = 0, turn = 0, wide = 1, tall = wide) {
  pen.save();
  pen.translate(x, y);
  if (turn) pen.rotate(turn);
  if (wide !== 1 || tall !== 1) pen.scale(wide, tall);
  pen.drawImage(part.sheet, part.x, part.y, part.width, part.height);
  pen.restore();
}

/** The same outline as the sheet, in one colour. */
function silhouette(sheet, color) {
  const copy = newSheet(sheet.width, sheet.height);
  const pen = copy.getContext('2d');
  pen.drawImage(sheet, 0, 0);
  pen.globalCompositeOperation = 'source-in';
  pen.fillStyle = color;
  pen.fillRect(0, 0, copy.width, copy.height);
  return copy;
}

/** A look: colour creeps in from the edges the shape leaves behind when it is pushed by (dx, dy). */
export function edgeLight(dx, dy, soft, color, strength = 1) {
  return (sheet) => {
    const veil = newSheet(sheet.width, sheet.height);
    const pen = veil.getContext('2d');
    pen.fillStyle = color;
    pen.fillRect(0, 0, veil.width, veil.height);
    pen.globalCompositeOperation = 'destination-out';
    if (soft) pen.filter = `blur(${soft * detail}px)`;
    pen.drawImage(sheet, dx * detail, dy * detail);
    const over = sheet.getContext('2d');
    over.save();
    over.setTransform(1, 0, 0, 1, 0, 0);
    over.globalCompositeOperation = 'source-atop';
    over.globalAlpha = strength;
    over.drawImage(veil, 0, 0);
    over.restore();
    return sheet;
  };
}

/** A look: paints on top of the shape and never outside it. */
export function onTop(draw, box) {
  return (sheet) => {
    const pen = sheet.getContext('2d');
    pen.save();
    pen.setTransform(detail, 0, 0, detail, -box[0] * detail, -box[1] * detail);
    pen.globalCompositeOperation = 'source-atop';
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    draw(pen);
    pen.restore();
    return sheet;
  };
}

/** A look: a line of even width around the whole shape. */
export function outlined(width, color) {
  return (sheet) => {
    const ink = silhouette(sheet, color);
    const result = newSheet(sheet.width, sheet.height);
    const pen = result.getContext('2d');
    const reach = width * detail;
    const steps = Math.max(16, Math.ceil(reach * 2.4));
    for (let step = 0; step < steps; step += 1) {
      const angle = (step / steps) * Math.PI * 2;
      pen.drawImage(ink, Math.cos(angle) * reach, Math.sin(angle) * reach);
    }
    pen.drawImage(sheet, 0, 0);
    return result;
  };
}

/** A look: light spilling out behind the shape. */
export function glowing(soft, color, strength = 1) {
  return (sheet) => {
    const light = silhouette(sheet, color);
    const result = newSheet(sheet.width, sheet.height);
    const pen = result.getContext('2d');
    pen.filter = `blur(${soft * detail}px)`;
    pen.globalAlpha = Math.min(1, strength);
    pen.drawImage(light, 0, 0);
    if (strength > 1) pen.drawImage(light, 0, 0);
    pen.filter = 'none';
    pen.globalAlpha = 1;
    pen.drawImage(sheet, 0, 0);
    return result;
  };
}

/** A look: the shape has thickness, seen as a darker copy pulled out behind it. */
export function thick(dx, dy, color) {
  return (sheet) => {
    const side = silhouette(sheet, color);
    const result = newSheet(sheet.width, sheet.height);
    const pen = result.getContext('2d');
    const steps = Math.ceil(Math.hypot(dx, dy) * detail);
    for (let step = steps; step > 0; step -= 1) pen.drawImage(side, (dx * detail * step) / steps, (dy * detail * step) / steps);
    pen.drawImage(sheet, 0, 0);
    return result;
  };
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
