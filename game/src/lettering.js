// The game's own lettering: every letter is a bent tube, written here as the line down its middle. No font file and no
// system font is used anywhere. Letters are 100 units tall between y = 0 and y = 100; the second number is the width.

const LINES = {
  A: ['M0 100 L30 9 Q37 -5 44 9 L74 100 M13 68 H61', 74],
  B: ['M0 0 V100 H33 C51 100 62 90 62 73 C62 57 51 48 34 48 H0 M34 48 C48 48 57 38 57 25 C57 9 47 0 31 0 H0', 62],
  C: ['M68 21 C61 7 51 0 38 0 C14 0 0 20 0 50 C0 80 14 100 38 100 C51 100 61 93 68 79', 68],
  D: ['M0 0 V100 H26 C53 100 69 80 69 50 C69 20 53 0 26 0 H0', 69],
  E: ['M55 0 H0 V100 H55 M0 49 H47', 55],
  F: ['M54 0 H0 V100 M0 50 H45', 54],
  G: ['M70 21 C62 7 52 0 39 0 C14 0 0 20 0 50 C0 80 14 100 39 100 C59 100 73 87 73 63 V54 H44', 73],
  H: ['M0 0 V100 M65 0 V100 M0 49 H65', 65],
  I: ['M0 0 V100', 0],
  J: ['M49 0 V69 C49 89 39 100 24 100 C11 100 3 92 0 79', 49],
  K: ['M0 0 V100 M60 0 L3 57 M22 39 L63 100', 63],
  L: ['M0 0 V100 H51', 51],
  M: ['M0 100 V0 L43 64 L86 0 V100', 86],
  N: ['M0 100 V0 L67 100 V0', 67],
  O: ['M41 0 C67 0 82 20 82 50 C82 80 67 100 41 100 C15 100 0 80 0 50 C0 20 15 0 41 0 Z', 82],
  P: ['M0 100 V0 H33 C51 0 62 12 62 29 C62 47 51 59 33 59 H0', 62],
  Q: ['M41 0 C67 0 82 20 82 50 C82 80 67 100 41 100 C15 100 0 80 0 50 C0 20 15 0 41 0 Z M52 71 L82 105', 84],
  R: ['M0 100 V0 H33 C51 0 62 12 62 28 C62 45 51 55 33 55 H0 M35 55 L63 100', 63],
  S: ['M58 19 C53 6 43 0 30 0 C13 0 2 10 2 25 C2 41 14 46 30 49 C48 52 60 58 60 75 C60 91 47 100 30 100 C15 100 5 93 0 80', 60],
  T: ['M0 0 H66 M33 0 V100', 66],
  U: ['M0 0 V62 C0 87 12 100 33 100 C54 100 66 87 66 62 V0', 66],
  V: ['M0 0 L36 100 L72 0', 72],
  W: ['M0 0 L26 100 L52 20 L78 100 L104 0', 104],
  X: ['M0 0 L65 100 M65 0 L0 100', 65],
  Y: ['M0 0 L34 53 L68 0 M34 53 V100', 68],
  Z: ['M0 0 H61 L0 100 H61', 61],
  0: ['M30 0 C49 0 60 18 60 50 C60 82 49 100 30 100 C11 100 0 82 0 50 C0 18 11 0 30 0 Z', 60],
  1: ['M12 19 L35 0 V100', 47],
  2: ['M2 26 C4 9 14 0 30 0 C47 0 57 11 57 27 C57 41 49 50 37 62 L0 100 H59', 60],
  3: ['M3 14 C9 5 18 0 29 0 C45 0 55 10 55 25 C55 40 44 48 27 48 C47 48 59 57 59 74 C59 90 47 100 29 100 C15 100 5 94 0 84', 60],
  4: ['M45 100 V0 L0 71 H61', 61],
  5: ['M53 0 H11 L6 46 C13 39 21 36 31 36 C48 36 59 49 59 67 C59 87 47 100 29 100 C15 100 6 94 0 84', 60],
  6: ['M52 10 C46 3 39 0 31 0 C11 0 0 20 0 54 C0 84 11 100 31 100 C48 100 59 87 59 69 C59 51 48 39 32 39 C15 39 4 50 1 64', 60],
  7: ['M0 0 H59 L23 100', 59],
  8: ['M30 47 C15 47 5 37 5 24 C5 9 15 0 30 0 C45 0 55 9 55 24 C55 37 45 47 30 47 C12 47 0 57 0 73 C0 90 12 100 30 100 C48 100 60 90 60 73 C60 57 48 47 30 47 Z', 60],
  9: ['M8 90 C14 97 21 100 29 100 C49 100 60 80 60 46 C60 16 49 0 29 0 C12 0 1 13 1 31 C1 49 12 61 28 61 C45 61 56 50 59 36', 60],
  '.': ['M0 100 v0.1', 0],
  ',': ['M5 97 L-2 117', 5],
  '!': ['M0 0 V60 M0 100 v0.1', 0],
  '?': ['M0 23 C3 8 13 0 28 0 C45 0 55 10 55 26 C55 46 28 46 28 69 M28 100 v0.1', 55],
  '=': ['M0 34 H50 M0 66 H50', 50],
  ':': ['M0 34 v0.1 M0 88 v0.1', 0],
  '-': ['M0 54 H36', 36],
  '+': ['M28 24 V82 M-1 53 H57', 56],
  '×': ['M0 31 L44 75 M44 31 L0 75', 44],
  '/': ['M42 -6 L0 106', 42],
  "'": ['M3 0 L0 20', 3],
  '·': ['M0 54 v0.1', 0],
  '%': ['M62 4 L6 96 M16 2 C27 2 32 10 32 20 C32 30 27 38 16 38 C5 38 0 30 0 20 C0 10 5 2 16 2 Z M52 62 C63 62 68 70 68 80 C68 90 63 98 52 98 C41 98 36 90 36 80 C36 70 41 62 52 62 Z', 68],
  '&': ['M70 100 L18 30 C10 18 15 0 32 0 C48 0 52 18 42 28 C30 40 0 46 0 72 C0 90 13 100 30 100 C50 100 63 82 66 60', 70],
  '←': ['M34 22 L0 54 L34 86 M2 54 H76', 76],
  '→': ['M42 22 L76 54 L42 86 M74 54 H0', 76],
  ' ': ['', 26],
};

const shapes = new Map();
function shapeOf(letter) {
  if (!shapes.has(letter)) shapes.set(letter, new Path2D((LINES[letter] ?? LINES['?'])[0]));
  return shapes.get(letter);
}

/** How wide a line of text is. `weight` is the tube's thickness for each unit of height. */
export function measure(text, size, weight = 0.2, space = 0.1) {
  const scale = (size * (1 - weight)) / 100;
  let width = 0;
  for (const letter of text) width += (LINES[letter] ?? LINES['?'])[1] * scale + size * weight + size * space;
  return Math.max(0, width - size * space);
}

/**
 * Writes a line of text with its top-left corner at (x, y): `size` is the height of a capital. `align` moves it: 0 left,
 * 0.5 middle, 1 right. Calls `ink(pen, letter, index)` before each letter when given, so one word can hold many colours.
 */
export function write(pen, text, x, y, size, color, { weight = 0.2, space = 0.1, align = 0, ink = null, thicker = 0 } = {}) {
  const scale = (size * (1 - weight)) / 100;
  const half = (size * weight) / 2;
  let left = x - measure(text, size, weight, space) * align;
  pen.save();
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  pen.strokeStyle = color;
  let index = 0;
  for (const letter of text) {
    if (ink) ink(pen, letter, index);
    pen.save();
    pen.translate(left + half, y + half);
    pen.scale(scale, scale);
    pen.lineWidth = (size * weight + thicker * 2) / scale;
    pen.stroke(shapeOf(letter));
    pen.restore();
    left += (LINES[letter] ?? LINES['?'])[1] * scale + size * weight + size * space;
    index += 1;
  }
  pen.restore();
  return left - size * space;
}

/** The middle line of one letter, for titles that bend the letters into something else. */
export function letterLine(letter) { return { line: shapeOf(letter), width: LINES[letter][1] }; }
