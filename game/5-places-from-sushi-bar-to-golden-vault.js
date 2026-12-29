// The sushi tower. The belts run up through the whole of it, and every level is another floor: the bar, a fish market, an
// aquarium, the engine room and the chef's own vault. Nothing in them is ever red or gold, until the vault lights up.
import { BELTS, BELT_LEFT, BELT_RIGHT, BELT_WIDE, BIG, HIGH, WIDE, beltX } from './sushi-bar.js';
import { beltWorth } from './longer-arm-bigger-haul-bigger-risk.js';
import { put, pictureOf, frameOf, getDetail, gradient, newSheet, shine } from './neon-ink.js';
import { drawRain } from './danger-6-searchlight-hunts-the-arm.js';
import { drawMamaAsleep } from './danger-7-mama-wakes-from-the-noise.js';
import { say } from './labels.js';
import { write } from './lettering.js';

export const PLACES = {
  bar: { name: 'SUSHI BAR', look: 'bar', wash: '#2f3dff', rail: '#6f86ff', deep: '#0a0836', shade: '#8f8ce0', dark: 0.36 },
  market: { name: 'FISH MARKET', look: 'market', wash: '#00a9d6', rail: '#3fe4ff', deep: '#021524', shade: '#8ce6f4', dark: 0.16 },
  tank: { name: 'AQUARIUM', look: 'tank', wash: '#8a2bf0', rail: '#c98bff', deep: '#12042e', shade: '#b48ae0', dark: 0.2 },
  engine: { name: 'ENGINE ROOM', look: 'engine', wash: '#00b884', rail: '#3dffc4', deep: '#011c17', shade: '#8cf0c4', dark: 0.14 },
  kitchen: { name: 'KITCHEN', look: 'kitchen', wash: '#3f8fd0', rail: '#9fdcff', deep: '#04101f', shade: '#9cc4e8', dark: 0.18 },
  roof: { name: 'ROOFTOP', look: 'roof', wash: '#2f6bff', rail: '#6fd8ff', deep: '#040a2c', shade: '#a4b8f0', dark: 0.1, tint: 0.24 },
  bedroom: { name: "MAMA'S BEDROOM", look: 'bedroom', wash: '#5a3cff', rail: '#a48cff', deep: '#05021a', shade: '#8c84d8', dark: 0.5, tint: 0.3, night: 0.42 },
  vault: { name: "CHEF'S VAULT", look: 'vault', wash: '#d626c8', rail: '#ff8cf5', deep: '#1c0228', shade: '#d084cc', dark: 0.3 },
};
/** The last ten seconds: everything pays double, so the lights go on in the vault, and it is all gold. */
export const LIT_VAULT = { ...PLACES.vault, wash: '#ff8a08', rail: '#ffd84a', deep: '#2a0c2a', shade: '#a18ad0', belt: '#5a1fd0', dark: 0.2, gold: true };
export const COUNTER_Y = 744;

const BELTS_WIDE = BELT_WIDE * BELTS;
/** The wall starts a little to the left of where it shows. */
const WALL_LEFT = BELT_RIGHT - 8;
const LINK = 96 * BIG;
const LINKS = Math.ceil(COUNTER_Y / LINK) + 1;
const sheets = new Map();

/** What `paint` paints on an empty sheet, painted once and kept. */
function once(key, width, height, detail, paint) {
  const name = `${key} ${detail}`; if (sheets.has(name)) return sheets.get(name);
  const sheet = newSheet(width * detail, height * detail); const pen = sheet.getContext('2d'); pen.scale(detail, detail); paint(pen, sheet);
  sheets.set(name, sheet); return sheet;
}

/** Everything on the sheet takes on the colour of the night. */
function washed(pen, sheet, color, strength, shade = '') {
  pen.save(); pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.globalCompositeOperation = 'color'; pen.globalAlpha = strength; pen.fillStyle = color; pen.fillRect(0, 0, sheet.width, sheet.height);
  if (shade) { pen.globalCompositeOperation = 'multiply'; pen.globalAlpha = 1; pen.fillStyle = shade; pen.fillRect(0, 0, sheet.width, sheet.height); }
  pen.restore();
}

/** A picture in the colours of a place, a little out of focus. It keeps its own frame. */
function tinted(name, place, { soft = 1.4, strength = place.tint ?? 0.72 } = {}) {
  const [, , width, height] = frameOf(name); const detail = Math.min(1.5, getDetail());
  return once(`${name} ${place.wash}`, width, height, detail, (pen, sheet) => {
    const lay = () => { pen.filter = `blur(${soft * detail}px)`; pen.drawImage(pictureOf(name), 0, 0, width, height); pen.filter = 'none'; };
    lay(); washed(pen, sheet, place.wash, strength); pen.globalCompositeOperation = 'destination-in'; lay();
  });
}
function putTinted(pen, name, place, x, y, turn = 0, wide = 1, tall = wide) {
  const [left, top, width, height] = frameOf(name); pen.save(); pen.translate(x, y); if (turn) pen.rotate(turn); pen.scale(wide, tall); pen.drawImage(tinted(name, place), left, top, width, height); pen.restore();
}

/** The wall behind the cat, painted once for each place. */
function wall(place) {
  return once(`wall ${place.wash}`, WIDE - WALL_LEFT, HIGH, getDetail(), (pen, sheet) => {
    pen.translate(-WALL_LEFT, 0); pen.fillStyle = place.deep; pen.fillRect(0, 0, WIDE, HIGH);
    pen.save(); pen.filter = `blur(${2.2 * getDetail()}px)`; put(pen, `${place.look}-wall`, 1046, 400); pen.restore();
    pen.save(); pen.globalCompositeOperation = 'multiply'; pen.fillStyle = gradient(pen, 0, 90, 0, HIGH, '#b8b0ff', '#8f86f0'); pen.fillRect(WALL_LEFT, 0, WIDE, HIGH); pen.restore();
    washed(pen, sheet, place.wash, place.tint ?? 0.78); if (place.night) { pen.save(); pen.globalAlpha = place.night; pen.fillStyle = place.deep; pen.fillRect(0, 0, WIDE, HIGH); pen.restore(); }
    shine(pen, 1056, 520, 470, place.wash, 0.66);
    pen.fillStyle = gradient(pen, 0, 0, 0, 170, 'rgba(6,3,30,0.92)', 'rgba(6,3,30,0)'); pen.fillRect(WALL_LEFT, 0, WIDE, 170);
  });
}

/** One belt from the ceiling to the counter. */
function strip(place) {
  const detail = getDetail(); const link = Math.round(LINK * detail) / detail;
  const plain = () => once(`plain ${place.look}`, BELT_WIDE, link * LINKS, detail, (pen) => { for (let index = 0; index < LINKS; index += 1) pen.drawImage(pictureOf(`${place.look}-belt`), 0, index * link, BELT_WIDE, link); });
  return once(`strip ${place.wash}`, BELT_WIDE, link * LINKS, detail, (pen, sheet) => {
    const lay = () => pen.drawImage(plain(), 0, 0, BELT_WIDE, link * LINKS);
    lay(); washed(pen, sheet, place.belt ?? place.wash, 0.8, place.shade); pen.globalCompositeOperation = 'destination-in'; lay();
  });
}

/** Paints every place beforehand, so that no level has to wait for a brush. */
export function paintPlaces() {
  for (const place of [...Object.values(PLACES), LIT_VAULT]) { wall(place); strip(place); for (const name of THINGS[place.look] ?? []) tinted(name, place); }
}

// ---- what moves on a floor: far below the belts, and on the wall
const THINGS = { market: ['market-tuna', 'market-float'], tank: ['tank-whale', 'tank-jelly'], engine: ['engine-cog'], kitchen: ['kitchen-burner'], roof: ['roof-street'], vault: ['vault-gold', 'vault-cat', 'vault-paw'] };
const round = (value, length) => ((value % length) + length) % length;

/** Seen through the open belts. `since` is how long the lift has been on this floor. */
const BELOW = {
  market(pen, place, { time }) { // big fish under the net, both ways
    for (const [y, speed, size, start] of [[250, 118, 0.94, 0], [560, -92, 1.16, 420], [400, 74, 0.7, 760], [690, 134, 0.62, 300]]) {
      const x = BELT_LEFT - 240 + round(start + time * speed, BELTS_WIDE + 480); pen.globalAlpha = 0.34 + size * 0.3;
      putTinted(pen, 'market-tuna', place, x, y + Math.sin(time * 1.7 + start) * 12, Math.sin(time * 4 + start) * 0.035, speed > 0 ? -size : size, size);
    }
  },
  tank(pen, place, { time, since }) { // the whale swims by once, the jellyfish go up and up
    pen.globalAlpha = 0.92; putTinted(pen, 'tank-whale', place, BELT_RIGHT + 330 - since * 128, 384 + Math.sin(since * 0.9) * 26, Math.sin(since * 0.9 + 1) * 0.05, 1.28);
    for (const [x, speed, size, start] of [[150, 62, 0.62, 200], [418, 48, 0.46, 700], [690, 74, 0.74, 520]]) {
      const beat = Math.sin(time * 3 + start); pen.globalAlpha = 0.72;
      putTinted(pen, 'tank-jelly', place, x + Math.sin(time * 0.8 + start) * 18, COUNTER_Y + 150 - round(start + time * speed + beat * 8, COUNTER_Y + 420), Math.sin(time * 0.7 + start) * 0.1, size * (1 + beat * 0.07), size * (1 - beat * 0.08));
    }
  },
  engine(pen, place, { belts }) { // a cogwheel between every two belts: when they run opposite ways, it is because it turns
    const size = 0.655; const reach = 1.585 * 100 * size;
    for (const [row, y] of [250, 632].entries()) for (let gap = 0; gap < BELTS - 1; gap += 1) {
      const turn = (belts[gap].moved - belts[gap + 1].moved) / 2 / reach; pen.globalAlpha = 1;
      putTinted(pen, 'engine-cog', place, beltX(gap) - BELT_WIDE / 2, y, turn + (gap % 2 ? Math.PI / 14 : 0) + row * 0.2, size);
    }
  },
  kitchen(pen, place, { time }) { // the gas is on: blue flames under every belt
    for (const [index, [x, y]] of [[0, 214], [1, 330], [0, 566], [1, 682]].entries()) {
      const at = BELT_LEFT + BELT_WIDE * (0.5 + x * 2 + (index % 2)); pen.globalAlpha = 1; putTinted(pen, 'kitchen-burner', place, at, y, 0, 1.02);
      shine(pen, at, y, 230, '#1d7dff', 0.5); pen.save(); pen.translate(at, y); pen.globalCompositeOperation = 'lighter';
      for (let flame = 0; flame < 14; flame += 1) {
        const long = 58 + 16 * Math.sin(time * 17 + flame * 2.7 + index * 1.3) + 9 * Math.sin(time * 29 + flame * 5.1); pen.save(); pen.rotate((flame * Math.PI) / 7 + Math.sin(time * 5 + flame) * 0.05);
        for (const [far, half, color] of [[long, 13, 'rgba(24,96,255,0.6)'], [long * 0.6, 7, 'rgba(130,225,255,0.75)']]) { pen.fillStyle = color; pen.beginPath(); pen.moveTo(66, -half); pen.quadraticCurveTo(66 + far * 0.6, -half * 1.1, 66 + far, 0); pen.quadraticCurveTo(66 + far * 0.6, half * 1.1, 66, half); pen.closePath(); pen.fill(); }
        pen.restore();
      }
      pen.restore();
    }
  },
  roof(pen, place, { time }) { // the city far down, its cars, and now and then a cloud in between
    const [x, y] = [440 + Math.sin(time * 0.5) * 9, 420 + Math.sin(time * 0.37) * 9]; pen.globalAlpha = 1; putTinted(pen, 'roof-street', place, x, y, 0, 1.06);
    for (let car = 0; car < 34; car += 1) {
      const across = car % 3 === 0; const street = ((car * 7) % 3) - 1; const way = car % 2 ? 1 : -1; const at = round(car * 211 + time * way * (70 + (car * 37) % 60), 900) - 450; const lane = street * 238 + way * 17;
      const [cx, cy] = across ? [x + at, y + lane] : [x + lane, y + at]; shine(pen, cx, cy, 24, way > 0 ? '#bfe8ff' : '#ff6ae8', 0.9); pen.fillStyle = way > 0 ? '#f4fbff' : '#ff9af0'; pen.fillRect(cx - (across ? 5 : 3), cy - (across ? 3 : 5), across ? 10 : 6, across ? 6 : 10);
    }
    for (const [speed, height, size] of [[34, 300, 260], [52, 610, 330]]) shine(pen, round(time * speed + height, BELTS_WIDE + 700) - 350, height, size, '#7f9cff', 0.34, 0.42);
    drawRain(pen, time, BELT_LEFT, BELT_RIGHT, '#8fd0ff', 0.4, 40);
  },
  bedroom(pen, place, { time, mama }) { if (mama) drawMamaAsleep(pen, mama, time); },
  vault(pen, place, { time }) { // more gold than anybody can count
    pen.globalAlpha = place.gold ? 0.9 : 0.5; for (const y of [150, 470, 790]) putTinted(pen, 'vault-gold', place, (BELT_LEFT + BELT_RIGHT) / 2, y);
    if (place.gold) for (let index = 0; index < 9; index += 1) { const beat = round(time * 0.9 + index * 0.37, 1); const dice = index * 7 + Math.floor(time * 0.9 + index * 0.37) * 13; pen.globalAlpha = 1; shine(pen, BELT_LEFT + Math.round((dice * 0.618 % 1) * BELTS) * BELT_WIDE, 140 + (dice * 0.377 % 1) * 580, 30 * Math.sin(beat * Math.PI), '#fff2b0', 1); }
  },
};

/** On the wall, behind the cat. */
const ASIDE = {
  market(pen, place, { time }) { for (const [x, y, size, start] of [[902, 262, 0.52, 0], [1232, 236, 0.6, 2]]) { const sway = Math.sin(time * 1.3 + start) * 0.07; pen.save(); pen.translate(x, y - 330 * size); pen.rotate(sway); putTinted(pen, 'market-float', place, 0, 330 * size, 0, size); pen.restore(); } },
  tank(pen, place, { time }) { for (const [x, speed, size, start] of [[918, 40, 0.56, 330], [1216, 54, 0.44, 40]]) { const beat = Math.sin(time * 3 + start); pen.globalAlpha = 0.9; putTinted(pen, 'tank-jelly', place, x + Math.sin(time * 0.7 + start) * 14, COUNTER_Y - round(start + time * speed + beat * 6, COUNTER_Y + 260), 0, size * (1 + beat * 0.07), size * (1 - beat * 0.08)); } },
  engine(pen, place, { belts }) { const turn = belts[1].moved / 90; putTinted(pen, 'engine-cog', place, 906, 246, turn, 0.52); putTinted(pen, 'engine-cog', place, 1236, 250, -turn + 0.1, 0.44); },
  roof(pen, place, { time }) { drawRain(pen, time, BELT_RIGHT, WIDE, '#9fd8ff', 0.6, 34); },
  vault(pen, place, { time }) { for (const [x, start] of [[906, 0], [1236, 1.6]]) { putTinted(pen, 'vault-cat', place, x, 218, 0, 0.6); putTinted(pen, 'vault-paw', place, x + 34, 196, 0.12 + Math.sin(time * 5 + start) * 0.34, 0.6); } },
};

/** One floor of the tower between two heights, moved down by `sunk`. */
function drawFloor(pen, place, scene, from, to, sunk) {
  if (to <= from) return;
  pen.save(); pen.beginPath(); pen.rect(0, from, WIDE, to - from); pen.clip();
  pen.save(); pen.translate(0, sunk); pen.fillStyle = place.deep; pen.fillRect(0, 0, WALL_LEFT + 10, HIGH);
  pen.save(); pen.beginPath(); pen.rect(BELT_LEFT, 0, BELTS_WIDE, HIGH); pen.clip();
  if (place.look !== 'bar') { shine(pen, 440, 300, 520, place.wash, 0.42, 0.8); BELOW[place.look](pen, place, scene); }
  pen.restore();
  pen.drawImage(wall(place), WALL_LEFT, 0, WIDE - WALL_LEFT, HIGH);
  if (ASIDE[place.look]) { pen.save(); pen.beginPath(); pen.rect(BELT_RIGHT, 0, WIDE, HIGH); pen.clip(); ASIDE[place.look](pen, place, scene); pen.fillStyle = gradient(pen, 0, 0, 0, 170, 'rgba(6,3,30,0.92)', 'rgba(6,3,30,0)'); pen.fillRect(BELT_RIGHT, 0, WIDE, 170); pen.restore(); }
  pen.restore();
  drawBelts(pen, scene.belts, place, scene);
  pen.restore();
}

/** While the lift goes up, the old floor sinks away and the next one comes down after it, with the ceiling in between. */
const BEAM = 68; const LIFT_FROM = 122 - BEAM; const LIFT_TO = COUNTER_Y + BEAM;
export function drawTower(pen, place, scene, { before = null, lift = 1, level = 0 } = {}) {
  if (!before || lift >= 1) { drawFloor(pen, place, scene, 0, HIGH, 0); return; }
  const line = LIFT_FROM + (LIFT_TO - LIFT_FROM) * lift;
  drawFloor(pen, before, { ...scene, since: scene.since + 12 }, line, HIGH, line - LIFT_FROM);
  drawFloor(pen, place, scene, 0, line, line - LIFT_TO);
  put(pen, 'level-beam', 640, line);
  say(pen, `${level + 1}  ${place.name}`, (BELT_LEFT + BELT_RIGHT) / 2, line - 33, 66, '#ffffff', { align: 0.5, weight: 0.24 });
}

/** The belts stay dark and their inner rails quiet: what rides on them has to be the bright thing. */
/** `thin` below 1 lets what is behind the belts show through. */
export function drawBelts(pen, belts, place, { dim = place.dark, time = 0, arrows: marks = 1, rich = 0, thin = 1 } = {}) {
  const line = strip(place); const long = line.height / getDetail(); const link = long / LINKS;
  pen.save();
  pen.beginPath(); pen.rect(BELT_LEFT, 0, BELTS_WIDE, COUNTER_Y); pen.clip();
  for (let belt = 0; belt < BELTS; belt += 1) {
    const x = beltX(belt); const { moved, way, turning = 0 } = belts[belt];
    pen.globalAlpha = thin; pen.drawImage(line, x - BELT_WIDE / 2, round((moved / LINK) * link, link) - link, BELT_WIDE, long); pen.globalAlpha = 1;
    const arrows = LINK * 2; const slide = round(moved, arrows);
    const swing = turning * turning * (3 - 2 * turning); // an arrow that swings round: this belt is about to
    pen.save(); pen.globalAlpha = (0.32 + 0.68 * Math.min(1, turning * 5)) * marks * thin;
    for (let y = slide - arrows + (belt % 2) * LINK; y < HIGH; y += arrows) put(pen, 'bar-arrow', x, y, (way > 0 ? 0 : Math.PI) + swing * Math.PI, BIG * (1 + 0.5 * Math.sin(Math.PI * Math.min(1, turning * 1.2))));
    pen.restore();
  }
  // darkness at both ends, so that things ride in out of the night
  pen.fillStyle = gradient(pen, 0, 96, 0, 236, 'rgba(6,3,34,0.94)', 'rgba(6,3,34,0)'); pen.fillRect(BELT_LEFT, 0, BELTS_WIDE, 236);
  pen.fillStyle = gradient(pen, 0, COUNTER_Y - 90, 0, COUNTER_Y, 'rgba(6,3,34,0)', 'rgba(6,3,34,0.7)'); pen.fillRect(BELT_LEFT, COUNTER_Y - 90, BELTS_WIDE, 90);
  if (dim) { pen.save(); pen.globalAlpha = dim; pen.fillStyle = place.deep; pen.fillRect(BELT_LEFT, 0, BELTS_WIDE, HIGH); pen.restore(); }
  pen.restore();
  for (let edge = 0; edge <= BELTS; edge += 1) { neonRail(pen, BELT_LEFT + edge * BELT_WIDE, place.rail, (edge % BELTS ? 0.62 - dim * 0.4 : 1 - dim * 0.4) * thin); if (place.gold || rich > 0) chase(pen, BELT_LEFT + edge * BELT_WIDE, time, edge % 2 ? 1 : -1, place.gold ? 1 : rich); }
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
export function drawPrices(pen, place, { lit = 0, pay = 1, fresh = 0, seen = 1 } = {}) {
  if (seen < 0.02) return;
  for (let belt = 0; belt < BELTS; belt += 1) {
    const text = `+${beltWorth(belt) * pay}`; const size = text.length > 4 ? 45 : 54; const on = belt < lit;
    const jump = Math.sin(Math.PI * Math.max(0, Math.min(1, (1 - fresh) * 2.4 - belt * 0.34))); // new prices pop up one after the other
    pen.save(); pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = Math.max(on ? 0.8 : 0.5, jump) * seen; pen.translate(beltX(belt), 696); pen.scale(1 + jump * 0.3, 1 + jump * 0.3); write(pen, text, 0, -size / 2, size, on || jump > 0.05 ? '#ffd84a' : place.rail, { align: 0.5, weight: 0.2 }); pen.restore();
  }
}

/** The counter's front edge. */
export function drawCounter(pen, place) {
  put(pen, 'bar-counter', 640, COUNTER_Y - 2, 0, 1, 1);
  pen.save(); pen.globalCompositeOperation = 'color'; pen.globalAlpha = 0.5; pen.fillStyle = place.wash; pen.fillRect(0, COUNTER_Y, WIDE, HIGH - COUNTER_Y); pen.restore();
  // what the lacquer mirrors: the rails, and the light the cat gives off
  pen.save(); pen.beginPath(); pen.rect(0, COUNTER_Y + 5, WIDE, HIGH); pen.clip();
  for (let edge = 0; edge <= BELTS; edge += 1) shine(pen, BELT_LEFT + edge * BELT_WIDE, COUNTER_Y + 6, 54, place.rail, 0.5, 0.9);
  shine(pen, 1040, COUNTER_Y + 4, 250, '#2ee6ff', 0.42, 0.24); shine(pen, 1200, COUNTER_Y + 10, 130, '#ff5ad8', 0.3, 0.4);
  pen.restore();
}
