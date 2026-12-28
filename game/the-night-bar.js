// The room: belts, wall and counter. Each speed has its own night colour; none of them is ever red or gold.
import { BELTS, BELT_LEFT, BELT_RIGHT, BELT_WIDE, BIG, HIGH, WIDE, beltX } from './sushi-bar.js';
import { beltWorth } from './longer-arm-bigger-haul-bigger-risk.js';
import { put, pictureOf, frameOf, getDetail, gradient, newSheet, shine } from './neon-ink.js';
import { write } from './lettering.js';

export const NIGHTS = [
  { wash: '#2f3dff', rail: '#6f86ff', deep: '#0a0836', shade: '#8f8ce0', dark: 0.36 },
  { wash: '#00a9d6', rail: '#3fe4ff', deep: '#03182e', shade: '#8ce6f4', dark: 0.1 },
  { wash: '#9a2bf0', rail: '#c98bff', deep: '#170538', shade: '#b48ae0', dark: 0.36 },
  { wash: '#00b884', rail: '#3dffc4', deep: '#02221c', shade: '#8cf0c4', dark: 0.1 },
  { wash: '#d626c8', rail: '#ff8cf5', deep: '#260336', shade: '#d084cc', dark: 0.3 },
];
/** The last ten seconds: everything pays double, so the whole bar turns gold. */
export const RUSH = { wash: '#ff8a08', rail: '#ffd84a', deep: '#2a0c2a', shade: '#a18ad0', belt: '#5a1fd0', dark: 0.2, gold: true };
export const COUNTER_Y = 744;

const rooms = new Map();
const links = new Map();

function washed(sheet, color, strength) {
  const pen = sheet.getContext('2d');
  pen.save(); pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.globalCompositeOperation = 'color'; pen.globalAlpha = strength; pen.fillStyle = color; pen.fillRect(0, 0, sheet.width, sheet.height);
  pen.restore();
}

/** The wall and the pit under the belts, painted once for each night. */
function room(night) {
  const key = `${night.wash}${getDetail()}`;
  if (rooms.has(key)) return rooms.get(key);
  const detail = getDetail(); const sheet = newSheet(WIDE * detail, HIGH * detail); const pen = sheet.getContext('2d');
  pen.scale(detail, detail);
  pen.fillStyle = night.deep; pen.fillRect(0, 0, WIDE, HIGH);
  pen.save(); pen.filter = `blur(${2.2 * detail}px)`; put(pen, 'bar-wall', 1046, 400); pen.restore();
  pen.save(); pen.globalCompositeOperation = 'multiply'; pen.fillStyle = gradient(pen, 0, 90, 0, HIGH, '#b8b0ff', '#8f86f0'); pen.fillRect(BELT_RIGHT, 0, WIDE, HIGH); pen.restore();
  washed(sheet, night.wash, 0.78);
  shine(pen, 1056, 520, 470, night.wash, 0.66);
  pen.fillStyle = gradient(pen, 0, 0, 0, 170, 'rgba(6,3,30,0.92)', 'rgba(6,3,30,0)'); pen.fillRect(BELT_RIGHT, 0, WIDE, 170);
  rooms.set(key, sheet);
  return sheet;
}

function link(night) {
  const key = `${night.wash}${getDetail()}`;
  if (links.has(key)) return links.get(key);
  const [, , width, height] = frameOf('bar-belt'); const detail = getDetail();
  const sheet = newSheet(width * detail, height * detail);
  sheet.getContext('2d').drawImage(pictureOf('bar-belt'), 0, 0, sheet.width, sheet.height);
  washed(sheet, night.belt ?? night.wash, 0.8);
  const pen = sheet.getContext('2d'); pen.globalCompositeOperation = 'multiply'; pen.fillStyle = night.shade; pen.fillRect(0, 0, sheet.width, sheet.height);
  links.set(key, sheet);
  return sheet;
}

/** Paints every night beforehand, so that no speed change has to wait for a brush. */
export function paintNights() { for (const night of [...NIGHTS, RUSH]) { room(night); link(night); } }

export function drawRoom(pen, night) { pen.drawImage(room(night), 0, 0, WIDE, HIGH); }

/** The belts stay dark and their inner rails quiet: what rides on them has to be the bright thing. */
export function drawBelts(pen, belts, night, { dim = night.dark, time = 0, arrows: marks = 1, rich = 0 } = {}) {
  const tile = link(night); const high = 96 * BIG;
  pen.save();
  pen.beginPath(); pen.rect(BELT_LEFT, 0, BELT_WIDE * BELTS, COUNTER_Y); pen.clip();
  for (let belt = 0; belt < BELTS; belt += 1) {
    const x = beltX(belt); const { moved, way, turning = 0 } = belts[belt]; const shift = ((moved % high) + high) % high;
    for (let y = shift - high; y < HIGH; y += high) pen.drawImage(tile, x - BELT_WIDE / 2, y, BELT_WIDE, high + 0.5);
    const arrows = high * 2; const slide = ((moved % arrows) + arrows) % arrows;
    const round = turning * turning * (3 - 2 * turning); // an arrow that swings round: this belt is about to
    pen.save(); pen.globalAlpha = (0.32 + 0.68 * Math.min(1, turning * 5)) * marks;
    for (let y = slide - arrows + (belt % 2) * high; y < HIGH; y += arrows) put(pen, 'bar-arrow', x, y, (way > 0 ? 0 : Math.PI) + round * Math.PI, BIG * (1 + 0.5 * Math.sin(Math.PI * Math.min(1, turning * 1.2))));
    pen.restore();
  }
  // darkness at both ends, so that things ride in out of the night
  pen.fillStyle = gradient(pen, 0, 96, 0, 236, 'rgba(6,3,34,0.94)', 'rgba(6,3,34,0)'); pen.fillRect(BELT_LEFT, 0, BELT_WIDE * BELTS, 236);
  pen.fillStyle = gradient(pen, 0, COUNTER_Y - 90, 0, COUNTER_Y, 'rgba(6,3,34,0)', 'rgba(6,3,34,0.7)'); pen.fillRect(BELT_LEFT, COUNTER_Y - 90, BELT_WIDE * BELTS, 90);
  if (dim) { pen.save(); pen.globalAlpha = dim; pen.fillStyle = night.deep; pen.fillRect(BELT_LEFT, 0, BELT_WIDE * BELTS, HIGH); pen.restore(); }
  pen.restore();
  for (let edge = 0; edge <= BELTS; edge += 1) { neonRail(pen, BELT_LEFT + edge * BELT_WIDE, night.rail, edge % BELTS ? 0.62 - dim * 0.4 : 1 - dim * 0.4); if (night.gold || rich > 0) chase(pen, BELT_LEFT + edge * BELT_WIDE, time, edge % 2 ? 1 : -1, night.gold ? 1 : rich); }
}

/** The number of seconds left, half as wide as the belts, beating behind the sushi. */
export function drawCountdown(pen, left) {
  const second = Math.ceil(left); const since = second - left; const beat = 1 + 0.16 * Math.max(0, 1 - since / 0.22);
  pen.save(); pen.beginPath(); pen.rect(BELT_LEFT, 0, BELT_WIDE * BELTS, COUNTER_Y); pen.clip();
  const lit = 0.5 + 0.5 * Math.max(0, 1 - since / 0.6); pen.translate((BELT_LEFT + BELT_RIGHT) / 2, 436); pen.scale(beat, beat); pen.globalCompositeOperation = 'lighter';
  for (const [weight, alpha] of [[0.13, 0.1], [0.085, 0.16], [0.04, 0.8]]) { pen.globalAlpha = alpha * lit; write(pen, String(second), 0, -230, 460, '#ffb81a', { align: 0.5, weight }); }
  pen.restore();
}

/** Lights that chase down the rails when everything pays double. */
function chase(pen, x, time, way, bright) {
  pen.save(); pen.globalAlpha = bright; pen.lineCap = 'round'; pen.strokeStyle = '#fff8d8'; pen.lineWidth = 7; pen.setLineDash([2, 46]); pen.lineDashOffset = -time * 420 * way;
  pen.beginPath(); pen.moveTo(x, 122); pen.lineTo(x, COUNTER_Y); pen.stroke(); pen.restore();
}

export function neonRail(pen, x, color, strength = 1) {
  pen.save();
  pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = 0.34 * strength;
  const glow = pen.createLinearGradient(x - 26, 0, x + 26, 0); for (const [at, bright] of [[0, 0], [0.2, 0.08], [0.36, 0.34], [0.5, 1], [0.64, 0.34], [0.8, 0.08], [1, 0]]) glow.addColorStop(at, `${color}${Math.round(bright * 255).toString(16).padStart(2, '0')}`);
  pen.fillStyle = glow; pen.fillRect(x - 26, 0, 52, COUNTER_Y); pen.strokeStyle = color;
  pen.globalCompositeOperation = 'source-over';
  pen.globalAlpha = 0.95 * strength; pen.lineWidth = 4.5; pen.beginPath(); pen.moveTo(x, 0); pen.lineTo(x, COUNTER_Y); pen.stroke();
  pen.restore();
}

/** What a piece from each belt is worth, painted on the belt like the distance on a running track. The ones the arm has reached light up. */
export function drawPrices(pen, night, { lit = 0, pay = 1, fresh = 0 } = {}) {
  for (let belt = 0; belt < BELTS; belt += 1) {
    const text = String(beltWorth(belt) * pay); const on = belt < lit;
    const jump = Math.sin(Math.PI * Math.max(0, Math.min(1, (1 - fresh) * 2.4 - belt * 0.34))); // new prices pop up one after the other
    pen.save(); pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = Math.max(on ? 0.8 : 0.5, jump); pen.translate(beltX(belt), 696); pen.scale(1 + jump * 0.3, 1 + jump * 0.3); write(pen, text, 0, -28, 56, on || jump > 0.05 ? '#ffd84a' : night.rail, { align: 0.5, weight: 0.2 }); pen.restore();
  }
}

/** The counter's front edge. */
export function drawCounter(pen, night) {
  put(pen, 'bar-counter', 640, COUNTER_Y - 2, 0, 1, 1);
  pen.save(); pen.globalCompositeOperation = 'color'; pen.globalAlpha = 0.5; pen.fillStyle = night.wash; pen.fillRect(0, COUNTER_Y, WIDE, HIGH - COUNTER_Y); pen.restore();
  // what the lacquer mirrors: the rails, and the light the cat gives off
  pen.save(); pen.beginPath(); pen.rect(0, COUNTER_Y + 5, WIDE, HIGH); pen.clip();
  for (let edge = 0; edge <= BELTS; edge += 1) shine(pen, BELT_LEFT + edge * BELT_WIDE, COUNTER_Y + 6, 54, night.rail, 0.5, 0.9);
  shine(pen, 1040, COUNTER_Y + 4, 250, '#2ee6ff', 0.42, 0.24); shine(pen, 1200, COUNTER_Y + 10, 130, '#ff5ad8', 0.3, 0.4);
  pen.restore();
}
