// What makes a hit feel like a hit: springs, flying rice, words that jump out, a shaken camera and a flash of light.
import { put } from './neon-ink.js';

const TAU = Math.PI * 2;
let throws = 77; const dice = { next: () => { throws = (throws * 16807) % 2147483647; return throws / 2147483647; } };

/** A value on a spring: pull it, let go, and it wobbles back. */
export function spring(rest = 0, stiff = 260, damp = 15) {
  return {
    at: rest, rest, speed: 0,
    kick(amount) { this.speed += amount; },
    step(dt) { const parts = Math.max(1, Math.ceil(dt / 0.008)); for (let part = 0; part < parts; part += 1) { const d = dt / parts; this.speed += ((this.rest - this.at) * stiff - this.speed * damp) * d; this.at += this.speed * d; } return this.at; },
  };
}

export function newFeel() {
  return { bits: [], words: [], flyers: [], rings: [], shake: 0, flash: 0, flashColor: '#ffffff', time: 0 };
}

export function burst(feel, kind, x, y, count, { speed = 420, up = 160, size = 1, spread = TAU, from = 0, life = 0.7, picture = '' } = {}) {
  for (let index = 0; index < count; index += 1) {
    const angle = from + (dice.next() - 0.5) * spread; const fast = speed * (0.35 + 0.65 * dice.next());
    feel.bits.push({ kind, x, y, vx: Math.cos(angle) * fast, vy: Math.sin(angle) * fast - up, turn: dice.next() * TAU, spin: (dice.next() - 0.5) * 14, size: size * (0.7 + 0.6 * dice.next()), age: 0, life: life * (0.7 + 0.6 * dice.next()), picture });
  }
}
/** `within` is how far to the left and to the right a word may go. */
export function word(feel, text, x, y, size, options = {}) { feel.words.push({ text, x, y, size, age: 0, life: 0.9, rise: 60, within: [6, 1274], ...options }); }
export function ring(feel, x, y, color, size = 220) { feel.rings.push({ x, y, color, size, age: 0, life: 0.38 }); }
export function fly(feel, picture, from, to, { delay = 0, time = 0.2, size = 1, small = 0.4 } = {}) { feel.flyers.push({ picture, from, to, age: -delay, life: time, size, small, turn: (dice.next() - 0.5) * 1.2 }); }
/** Whoever has asked the computer for less movement gets a nudge instead of a jolt, and a glimmer instead of a flash. */
const wish = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const gently = (amount, share = 0.2) => (wish?.matches ? amount * share : amount);
export function jolt(feel, amount, flash = 0, color = '#ffffff') { feel.shake = Math.max(feel.shake, gently(amount)); if (flash) { feel.flash = gently(flash, 0.35); feel.flashColor = color; } }

/** How fast the light things fall; smoke goes up. */
const FALLS = { spark: 300, gleam: 300, smoke: -420, bubble: -240 };
const alive = (list, dt) => { for (let index = list.length - 1; index >= 0; index -= 1) { list[index].age += dt; if (list[index].age >= list[index].life) list.splice(index, 1); } };

/** Food and sparks keep the time of the bar and hang still in a freeze; `real` drives words, light and shaking. */
export function stepFeel(feel, dt, real = dt) {
  feel.time += real;
  for (const bit of feel.bits) { bit.vy += (FALLS[bit.kind] ?? 1500) * dt; bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.vx *= 1 - 1.6 * dt; bit.turn += bit.spin * dt; }
  alive(feel.bits, dt); alive(feel.flyers, Math.max(dt, real * 0.6)); alive(feel.words, real); alive(feel.rings, real);
  feel.shake = Math.max(0, feel.shake - real * (18 + feel.shake * 5));
  feel.flash = Math.max(0, feel.flash - real * 4.5);
}

export const shaken = (feel) => [Math.sin(feel.time * 91) * feel.shake, Math.cos(feel.time * 77) * feel.shake * 0.8];

export function drawBits(pen, feel) {
  for (const { x, y, color, size, age, life } of feel.rings) { const t = age / life; pen.save(); pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = (1 - t) ** 1.5; pen.strokeStyle = color; pen.lineWidth = 22 * (1 - t) + 2; pen.beginPath(); pen.arc(x, y, size * (0.25 + 0.75 * Math.sqrt(t)), 0, TAU); pen.stroke(); pen.restore(); }
  for (const bit of feel.bits) {
    const left = 1 - bit.age / bit.life; pen.save(); pen.translate(bit.x, bit.y); pen.rotate(bit.turn); pen.globalAlpha = Math.min(1, left * 2.4);
    if (bit.picture) { put(pen, bit.picture, 0, 0, 0, bit.size); } else if (bit.kind === 'rice') {
      const born = Math.max(0, Math.min(1, (bit.age - 0.03) / 0.07)); pen.scale(born, born); // before it flies apart it is only a stain
      pen.fillStyle = '#8f9bf0'; pen.beginPath(); pen.ellipse(1.5, 2, 9 * bit.size, 5 * bit.size, 0, 0, TAU); pen.fill(); pen.fillStyle = '#ffffff'; pen.beginPath(); pen.ellipse(0, 0, 9 * bit.size, 5 * bit.size, 0, 0, TAU); pen.fill();
    } else if (bit.kind === 'smoke') {
      pen.globalAlpha = Math.min(0.5, left * 0.8); pen.fillStyle = '#a9b4ff'; pen.beginPath(); pen.arc(0, 0, (14 + 26 * (1 - left)) * bit.size, 0, TAU); pen.fill();
    } else if (bit.kind === 'chip') { // a splinter of ice
      pen.fillStyle = '#c8f4ff'; pen.strokeStyle = '#ffffff'; pen.lineWidth = 2; pen.beginPath(); for (const [x, y] of [[-9, 2], [-2, -9], [10, -3], [3, 9]]) pen.lineTo(x * bit.size, y * bit.size); pen.closePath(); pen.fill(); pen.stroke();
    } else if (bit.kind === 'bubble') {
      const r = 13 * bit.size * (0.6 + 0.4 * (1 - left)); pen.fillStyle = 'rgba(150,235,255,0.25)'; pen.strokeStyle = '#d8ffff'; pen.lineWidth = 2.6; pen.beginPath(); pen.arc(0, 0, r, 0, TAU); pen.fill(); pen.stroke(); pen.fillStyle = '#ffffff'; pen.beginPath(); pen.arc(-r * 0.35, -r * 0.4, r * 0.18, 0, TAU); pen.fill();
    } else if (bit.kind === 'star') {
      pen.fillStyle = '#fff3a0'; pen.beginPath(); for (let point = 0; point < 8; point += 1) { const r = (point % 2 ? 4 : 15) * bit.size * (0.4 + 0.6 * left); pen.lineTo(Math.cos((point * TAU) / 8) * r, Math.sin((point * TAU) / 8) * r); } pen.closePath(); pen.fill();
    } else { pen.globalCompositeOperation = 'lighter'; pen.fillStyle = bit.kind === 'ember' ? '#ff5a30' : bit.kind === 'gleam' ? '#7df4ff' : '#ffd84a'; pen.beginPath(); pen.arc(0, 0, 6 * bit.size * left, 0, TAU); pen.fill(); }
    pen.restore();
  }
  for (const flyer of feel.flyers) {
    if (flyer.age < 0) { put(pen, flyer.picture, flyer.from[0], flyer.from[1], 0, flyer.size); continue; }
    const t = flyer.age / flyer.life; const ease = t * t * (3 - 2 * t); const hop = Math.sin(Math.PI * t) * -46;
    put(pen, flyer.picture, flyer.from[0] + (flyer.to[0] - flyer.from[0]) * ease, flyer.from[1] + (flyer.to[1] - flyer.from[1]) * ease + hop, flyer.turn * t, flyer.size + (flyer.small - flyer.size) * ease);
  }
}

export function drawFlash(pen, feel) {
  if (feel.flash <= 0) return;
  pen.save(); pen.globalAlpha = Math.min(0.75, feel.flash); pen.fillStyle = feel.flashColor; pen.fillRect(-60, -60, 1400, 920); pen.restore();
}
