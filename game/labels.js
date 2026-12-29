// Words and sums on the screen, all in the game's own hand.
import { letterLine, measure, write } from './lettering.js';
import { put } from './neon-ink.js';

export const INK = '#0a0530';

/** Plain words: a bright face on a dark edge. */
export function say(pen, text, x, y, size, color = '#ffffff', options = {}) {
  write(pen, text, x, y, size, INK, { weight: 0.2, thicker: size * 0.16, ...options });
  write(pen, text, x, y, size, color, { weight: 0.2, ...options });
}

/** A shout: thick letters with a side to them, tilted, growing from the middle. */
export function shout(pen, text, x, y, size, { face = '#ffffff', side = '#4a1fd0', turn = 0, grow = 1, alpha = 1, weight = 0.27 } = {}) {
  pen.save();
  pen.globalAlpha *= alpha;
  pen.translate(x, y); pen.rotate(turn); pen.scale(grow, grow);
  const top = -size / 2;
  write(pen, text, 0, top + size * 0.07, size, INK, { weight, thicker: size * 0.26, align: 0.5 });
  write(pen, text, 0, top + size * 0.1, size, side, { weight, thicker: size * 0.07, align: 0.5 });
  write(pen, text, 0, top, size, face, { weight, align: 0.5 });
  pen.restore();
}

/** Every shout that is still in the air. */
export function drawWords(pen, feel) {
  for (const { text, x, y, size: wanted, age, life, rise, face, side, turn = 0, within: [from, to] } of feel.words) {
    const size = Math.min(wanted, (wanted * (to - from)) / 1.1 / (measure(text, wanted, 0.27) + wanted * 0.4)); // a long cry is a smaller one
    const t = age / life; const grow = age < 0.09 ? 0.4 + (age / 0.09) * 0.85 : 1 + 0.25 * Math.max(0, 1 - (age - 0.09) / 0.12);
    const half = (measure(text, size, 0.27) / 2 + size * 0.2) * grow; const at = Math.max(from + half, Math.min(to - half, x)); // rather over the cat than off the screen
    shout(pen, text, at, y - rise * t, size, { face, side, turn, grow, alpha: Math.min(1, (1 - t) * 4) });
  }
}

const NAMES = { ',': 'comma', '+': 'plus', '×': 'times' };
const STEPS = { '+': 54, '×': 50, ',': 4 };
const stepOf = (letter) => (STEPS[letter] ?? letterLine(letter).width) + 42;

export const goldWidth = (text, high) => ([...text].reduce((sum, letter) => sum + stepOf(letter), 0) * high) / 138;

/** A sum of money in modelled gold digits, `high` tall. `hop(index)` lifts single digits. */
export function gold(pen, text, x, y, high, { align = 0.5, hop } = {}) {
  const scale = high / 138;
  let at = x - goldWidth(text, high) * align;
  [...text].forEach((letter, index) => {
    const step = stepOf(letter) * scale;
    put(pen, `gold-${NAMES[letter] ?? letter}`, at + step / 2, y - (hop ? hop(index) : 0), 0, scale);
    at += step;
  });
}

export const commas = (number) => String(Math.round(number)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export { measure };
