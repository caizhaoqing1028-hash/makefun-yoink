// Draws a run while it is being played, and turns what happens in it into faces, jolts, words and sound.
import { ARM_Y, BELT_LEFT, BELT_RIGHT, BIG, PAW_HOME, beltX } from './sushi-bar.js';
import { atStake } from './a-60-second-run.js';
import { isLastRush, payRate, secondsLeft } from './last-10-seconds-pay-double.js';
import { armCrosses, armIsOut } from './longer-arm-bigger-haul-bigger-risk.js';
import { SPEEDS } from './5-speeds-each-adds-a-danger.js';
import { drawSnapper } from './danger-1-snapper-bites.js';
import { SWORD_WARNS, drawSwordLane, drawSwordfish } from './danger-2-swordfish-charges.js';
import { OCTOPUS_PATIENCE, drawOctopus, drawTurns } from './danger-3-octopus-ties-the-arm.js';
import { CHEF_WARNS, drawChef, drawChefHimself } from './danger-4-chef-chops-it-all.js';
import { armHeightAt, armLine, drawArm, drawPaw } from './the-arm.js';
import { NIGHTS, RUSH, drawBelts, drawCounter, drawCountdown, drawRoom } from './the-night-bar.js';
import { FEELINGS, drawCat } from './cat.js';
import { put, shine } from './neon-ink.js';
import { INK, commas, drawWords, gold, goldWidth, measure, say, shout } from './labels.js';
import { drawHud } from './hud-score-clock-speed-lives.js';
import { burst, drawBits, drawFlash, fly, jolt, newFeel, ring, shaken, spring, stepFeel, word } from './hit-stop-squash-flying-rice.js';

export const CAT_AT = [1050, 522];
export const CAT_SIZE = 0.86;
export const MOUTH_AT = [1050, 637];
export const GRIP_AT = [1206, 742];
export const GRIP_SIZE = 0.86;
const PRICE_X = 1032; // the middle of the wall above the cat
const BELTS_X = (BELT_LEFT + BELT_RIGHT) / 2;
const SUSHI = ['sushi-egg', 'sushi-roll', 'sushi-corn'];
export const pictureFor = (piece) => (piece.kind === 'gold' ? 'sushi-gold' : SUSHI[piece.look]);
/** From the paw coming home to the first bite. */
const CHEW_AT = 0.17;
const CRIES = { snapper: 'CHOMP!', swordfish: 'STABBED!', octopus: 'TIED UP!', chef: 'CHOPPED!' };

export function newView() {
  return {
    feel: newFeel(), time: 0, shown: 0, hop: 0, lost: 0, mood: 'calm', moodUntil: 0, look: [-0.6, 0.1], blink: 0, nextBlink: 2,
    tilt: spring(0, 220, 14), squash: spring(1, 420, 17), lean: spring(0, 240, 16), stake: spring(1, 380, 16), wave: 0, sums: [], banner: null, later: [], chatter: 0, night: NIGHTS[0], before: null, change: 1, culprit: null, line: armLine(PAW_HOME), used: 0,
  };
}

const nightOf = (run) => (isLastRush(run) ? RUSH : NIGHTS[run.speed]);

/** Seconds until the nearest danger shuts on the arm where it is now. */
export function dangerIn(run) {
  const { arm } = run; let soon = 9; let at = null;
  const note = (seconds, x, y) => { if (seconds < soon) { soon = seconds; at = [x, y]; } };
  for (const rider of run.riders) if (rider.kind === 'snapper' && !rider.done && armCrosses(arm, beltX(rider.belt))) note(((ARM_Y - rider.y) * run.belts[rider.belt].way - 26) / SPEEDS[run.speed].belt, beltX(rider.belt), rider.y);
  if (run.sword && !run.sword.done && armCrosses(arm, beltX(run.sword.belt))) note(SWORD_WARNS - run.sword.warn, beltX(run.sword.belt), 160);
  if (run.octopus && run.octopus.tied > 0 && !run.octopus.leaving && armCrosses(arm, run.octopus.x)) note((1 - run.octopus.tied) * OCTOPUS_PATIENCE, run.octopus.x, ARM_Y + 60);
  if (run.chef && !run.chef.down && armIsOut(arm)) note(CHEF_WARNS - run.chef.warn, 400, ARM_Y - 160);
  return { soon, at };
}

/** Where on the arm something is about to strike, and how nearly: what the arm shows in red. */
export function heatOnArm(run) {
  const { arm } = run; const hot = []; if (!armIsOut(arm)) return hot;
  const rise = (seconds, from) => Math.min(1, Math.max(0, 1 - seconds / from)) ** 0.7;
  for (const rider of run.riders) if (rider.kind === 'snapper' && !rider.done && armCrosses(arm, beltX(rider.belt))) hot.push([beltX(rider.belt), rise(Math.max(0, ((ARM_Y - rider.y) * run.belts[rider.belt].way - 26) / SPEEDS[run.speed].belt), 1.1)]);
  if (run.sword && !run.sword.done && armCrosses(arm, beltX(run.sword.belt))) hot.push([beltX(run.sword.belt), rise(SWORD_WARNS - run.sword.warn, SWORD_WARNS)]);
  if (run.octopus && !run.octopus.leaving && armCrosses(arm, run.octopus.x)) hot.push([run.octopus.x, Math.min(1, run.octopus.tied * 1.2), 56]);
  if (run.chef && !run.chef.down) hot.push([400, rise(CHEF_WARNS - run.chef.warn, CHEF_WARNS), 700]);
  return hot;
}

/** The same warning over the haul, so that a full arm does not hide it. */
function heatGlow(pen, hot, view) {
  for (const [x, heat, half = 92] of hot) {
    if (heat < 0.15 || half > 200) continue;
    const beat = heat > 0.6 ? 0.82 + 0.18 * Math.sin(view.time * 44) : 1;
    shine(pen, x, armHeightAt(view.line, x), half * 1.45, 'rgba(255,36,16,1)', Math.min(1, (heat - 0.15) * 1.25) * beat, 0.62);
  }
}

function setMood(view, mood, seconds) { view.mood = mood; view.moodUntil = view.time + seconds; }

/** Sixty seconds are up: whatever was being shouted, this is louder. */
export function ringTheBell(view) {
  view.feel.words.length = 0; view.culprit = null; view.lost = 0;
  view.banner = { big: 'TIME!', age: 0, middle: true };
  setMood(view, 'star', 2); view.squash.kick(4); jolt(view.feel, 10, 0.35, '#ffe36a');
  for (const x of [-240, 0, 240]) burst(view.feel, 'star', BELTS_X + x, 400, 14, { speed: 760, up: 320, life: 0.9 });
}

/** One thing that happened: show it. */
function feelEvent(view, run, event) {
  const { feel } = view;
  switch (event.type) {
    case 'reach': view.tilt.kick(-1.2); view.squash.kick(1.6); view.used += 1; break;
    case 'stick': {
      burst(feel, 'rice', event.x, ARM_Y, 6, { speed: 260, up: 120, life: 0.45 });
      if (event.kind === 'gold') { burst(feel, 'star', event.x, ARM_Y, 12, { speed: 460, life: 0.7 }); ring(feel, event.x, ARM_Y, '#ffe36a', 170); feel.words = feel.words.filter((other) => !other.rich); word(feel, 'GOLD!', event.x, ARM_Y - 96, 54, { face: '#ffe36a', side: '#b85a00', life: 0.7, rich: true }); }
      view.stake.kick(5);
      break;
    }
    case 'let-go': view.tilt.kick(2.6); view.squash.kick(-2.4); view.wave = Math.min(16, 5 + event.count * 2); break;
    case 'eat': {
      const { count, paid, close, pieces } = event;
      // the haul flies off the paw into an open mouth, and only then does the cat get to chew
      pieces.slice(-9).forEach((piece, index) => fly(feel, pictureFor(piece), [PAW_HOME + 20 - index * 5, ARM_Y - 6 - index * 13], MOUTH_AT, { delay: index * 0.022, time: 0.15, size: 0.84 * BIG, small: 0.3 }));
      view.sums.push({ paid, age: 0, close });
      setMood(view, 'gulp', CHEW_AT + 0.05);
      view.later.push({ at: view.time + CHEW_AT, act: () => {
        burst(feel, 'rice', MOUTH_AT[0] - 20, MOUTH_AT[1] - 6, 4 + Math.min(20, count * 3), { speed: 460, up: 240, life: 0.6 });
        if (count > 2) burst(feel, 'star', MOUTH_AT[0], MOUTH_AT[1] - 30, Math.min(24, count * 3), { speed: 680, up: 280, life: 0.7 });
        view.squash.kick(-4 - Math.min(6, count)); view.tilt.kick(1.4); jolt(feel, Math.min(12, 2 + count * 1.4));
        setMood(view, close ? 'relief' : count >= 7 ? 'star' : 'full', close ? 0.6 : 0.42 + Math.min(0.3, count * 0.03));
      } });
      break;
    }
    case 'close': {
      ring(feel, event.x, ARM_Y, '#ffffff', 260); jolt(feel, 5, 0.18, '#ffffff');
      word(feel, 'CLOSE! ×2', Math.min(520, Math.max(300, event.x)), ARM_Y - 130, 78, { face: '#ffe36a', side: '#5a1fd0', turn: -0.07, life: 0.95, rise: 40 });
      setMood(view, 'terror', 0.3);
      break;
    }
    case 'bite': {
      jolt(feel, 26, 0.5, '#ff2a1a'); view.lost = 1; view.culprit = { x: event.x, danger: event.danger, at: view.time };
      burst(feel, 'ember', event.x, ARM_Y, 26, { speed: 760, life: 0.8 }); ring(feel, event.x, ARM_Y, '#ff4a30', 330);
      for (const piece of event.dropped) burst(feel, 'piece', piece.x, ARM_Y, 1, { speed: 620, up: 520, life: 1.3, picture: pictureFor(piece), size: 0.8 * BIG });
      word(feel, CRIES[event.danger], Math.min(500, Math.max(300, event.x)), ARM_Y - 150, 96, { face: '#ffffff', side: '#e01230', turn: 0.05, life: 1.25, rise: 20 });
      setMood(view, 'scream', 0.95);
      break;
    }
    case 'speed': view.before = view.night; view.night = nightOf(run); view.change = 0; view.banner = { big: `SPEED ${event.speed + 1}`, small: SPEEDS[event.speed].adds, age: 0 }; break;
    case 'last-rush': view.before = view.night; view.night = RUSH; view.change = 0; view.banner = { big: 'LAST 10!', small: 'SUSHI PAYS DOUBLE', age: 0, gold: true }; jolt(feel, 8, 0.4, '#ffd84a'); break;
    case 'turn': burst(feel, 'spark', beltX(event.belt), ARM_Y, 18, { speed: 700, life: 0.5 }); break;
    default: break;
  }
}

export function stepView(view, run, dt, hear = () => {}) {
  for (const event of run.events) { feelEvent(view, run, event); hear(event, run); }
  run.events.length = 0;
  view.time += dt; stepFeel(view.feel, dt * (run.freeze > 0 ? 0.04 : run.slow > 0 ? 0.35 : 1), dt);
  view.tilt.step(dt); view.squash.step(dt); view.lean.step(dt); view.stake.step(dt);
  view.change = Math.min(1, view.change + dt * 2.4); view.wave *= Math.exp(-dt * 9); view.lost = Math.max(0, view.lost - dt * 1.6);
  for (let index = 0; index < view.later.length; index += 1) if (view.time >= view.later[index].at) { view.later.splice(index, 1)[0].act(); index -= 1; }
  if (view.banner) { view.banner.age += dt; if (view.banner.age > 1.7) view.banner = null; }
  for (let index = view.sums.length - 1; index >= 0; index -= 1) { const sum = view.sums[index]; sum.age += dt; if (sum.age > 0.62) { view.sums.splice(index, 1); view.hop = 1; } }
  const waiting = view.sums.reduce((total, sum) => total + sum.paid, 0); const target = run.score - waiting;
  view.shown = view.shown < target ? Math.min(target, view.shown + Math.max(60, (target - view.shown) * 14) * dt + (target - view.shown > 5 ? 0 : 5)) : target;
  view.hop = Math.max(0, view.hop - dt * 3.4);
  // blinking and looking
  view.nextBlink -= dt; if (view.nextBlink < 0) { view.blink = 0.14; view.nextBlink = 1.6 + Math.abs(Math.sin(view.time * 9.1)) * 2.4; } view.blink = Math.max(0, view.blink - dt);
  const danger = dangerIn(run); const goal = danger.at && danger.soon < 1.6 ? danger.at : [run.arm.paw, ARM_Y];
  const away = Math.hypot(goal[0] - CAT_AT[0], goal[1] - CAT_AT[1]) || 1; const wish = [((goal[0] - CAT_AT[0]) / away) * 0.95, ((goal[1] - CAT_AT[1]) / away) * 0.9];
  for (const axis of [0, 1]) view.look[axis] += (wish[axis] - view.look[axis]) * Math.min(1, dt * 14);
  view.danger = danger;
  // teeth chatter faster and faster as they close in on an arm
  view.chatter -= dt; if (armIsOut(run.arm) && danger.soon < 1 && view.chatter <= 0 && !run.over && run.freeze <= 0) { view.chatter = 0.055 + 0.15 * danger.soon; hear({ type: 'near', soon: danger.soon }); }
  view.line = armLine(run.arm.paw, { sag: Math.min(16, run.arm.load.length * 2.4), wave: view.wave, time: view.time, lift: run.arm.phase === 'home' ? Math.sin(view.time * 3.2) * 5 : 0 });
}

/** The face that goes with what is going on. */
function faceNow(view, run) {
  const { arm } = run; const out = armIsOut(arm); const { soon } = view.danger ?? { soon: 9 };
  let mood = 'hunting';
  if (view.time < view.moodUntil) mood = view.mood === 'scream' ? 'terror' : view.mood;
  else if (out && soon < 0.3) mood = 'terror';
  else if (out && soon < 0.75) mood = 'alarmed';
  else if (out && arm.load.length >= 2) mood = 'greedy';
  else if (!out) mood = 'calm';
  const face = { ...FEELINGS[mood], look: view.look, blink: view.blink > 0 && mood !== 'terror' ? Math.sin((view.blink / 0.14) * Math.PI) : 0 };
  if (mood === 'greedy') face.pupil = Math.min(1.62, 1.2 + arm.load.length * 0.07);
  return face;
}

/** Lines that hang in the air behind everything the belts carry: the faster the belts, the longer the lines. */
function drawTrails(pen, run) {
  const { belt } = SPEEDS[run.speed]; pen.save(); pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round'; pen.lineWidth = 7;
  for (const rider of run.riders) {
    const bites = rider.kind === 'snapper'; if (rider.done || bites && rider.y < 0) continue;
    const { way } = run.belts[rider.belt]; const color = bites ? '255,84,50' : rider.kind === 'gold' ? '255,214,90' : '130,170,255';
    for (const [aside, start, share] of [[-50, 62, 0.75], [0, 84, 1], [50, 62, 0.6]]) {
      const x = beltX(rider.belt) + aside; const from = rider.y - way * start; const to = from - way * (belt - 90) * share;
      const paint = pen.createLinearGradient(0, from, 0, to); paint.addColorStop(0, `rgba(${color},0.62)`); paint.addColorStop(1, `rgba(${color},0)`);
      pen.strokeStyle = paint; pen.beginPath(); pen.moveTo(x, from); pen.lineTo(x, to); pen.stroke();
    }
  }
  pen.restore();
}

export function drawRiders(pen, run, view) {
  for (const rider of run.riders) {
    if (rider.kind === 'snapper') continue;
    const x = beltX(rider.belt); const bob = Math.sin(view.time * 5 + rider.id) * 0.03;
    const past = ((rider.y - ARM_Y) * (run.belts[rider.belt].way) - 50) / 70; // out of reach, and it looks it
    pen.save(); pen.globalAlpha *= 1 - 0.68 * Math.min(1, Math.max(0, past));
    put(pen, 'plate', x, rider.y, 0, 0.86 * BIG);
    if (rider.kind === 'gold') shine(pen, x, rider.y, 110 * BIG, 'rgba(255,190,40,0.75)');
    put(pen, pictureFor(rider), x, rider.y - 3, bob, 0.92 * BIG);
    if (rider.kind === 'gold') twinkle(pen, x, rider.y, view.time);
    pen.restore();
  }
}

export function twinkle(pen, x, y, time) {
  pen.save(); pen.globalCompositeOperation = 'lighter'; pen.fillStyle = '#fffbe0';
  for (let index = 0; index < 3; index += 1) { const beat = Math.max(0, Math.sin(time * 5 + index * 2.1)); const [dx, dy] = [[-44, -30], [40, -36], [30, 26]][index]; const size = 15 * beat; pen.beginPath(); for (let point = 0; point < 8; point += 1) { const r = point % 2 ? size * 0.22 : size; pen.lineTo(x + dx + Math.cos((point * Math.PI) / 4) * r, y + dy + Math.sin((point * Math.PI) / 4) * r); } pen.fill(); }
  pen.restore();
}

/** The haul sits on the arm as a tidy row, shoulder to shoulder, each piece near the belt it came from. */
function rowOf(load, paw) {
  const row = load.map((piece) => ({ piece, x: piece.x })).sort((a, b) => a.x - b.x); const from = Math.min(paw + 66, BELT_RIGHT - 50); const to = BELT_RIGHT + 6;
  const gap = Math.min(94, (to - from) / Math.max(1, row.length - 1));
  for (let round = 0; round < 12; round += 1) {
    for (let index = 1; index < row.length; index += 1) { const lack = gap - (row[index].x - row[index - 1].x); if (lack > 0) { row[index].x += lack / 2; row[index - 1].x -= lack / 2; } }
    row.forEach((spot, index) => { spot.x = Math.min(to - (row.length - 1 - index) * gap, Math.max(from + index * gap, spot.x)); });
  }
  return row;
}

function drawHaul(pen, run, view) {
  for (const { piece, x: goal } of rowOf(run.arm.load, run.arm.paw)) {
    const age = run.moved - piece.stuckAt; const pop = 1 + 0.34 * Math.max(0, 1 - age / 0.16);
    piece.at = piece.at === undefined || run.arm.phase === 'yoink' ? goal : piece.at + (goal - piece.at) * 0.22; const x = piece.at;
    const height = armHeightAt(view.line, x) + (piece.y - ARM_Y) * Math.max(0, 1 - age / 0.12);
    if (piece.kind === 'gold') shine(pen, x, height, 100, 'rgba(255,190,40,0.7)');
    put(pen, pictureFor(piece), x, height - 2, Math.sin(piece.stuckAt * 40) * 0.09, 0.8 * BIG * pop, 0.8 * BIG * (2 - pop));
  }
}

/** Every piece multiplies the whole haul: the number grows under the paw as the arm fills up. */
function drawTimes(pen, run, view) {
  const count = run.arm.load.length; if (count < 2 || !armIsOut(run.arm)) return;
  const [x, y] = view.line[view.line.length - 1]; const high = 56 + Math.min(10, count) * 4;
  shout(pen, `×${count}`, Math.max(BELT_LEFT + 70, x + 4), y + 78 + high / 2, high, { face: '#ffe36a', side: '#8a3a00', turn: -0.05, grow: 0.7 + 0.3 * view.stake.at });
}

/** As tall as wished, but never wider than the space above the cat. */
const fitGold = (text, wish) => Math.min(wish, (456 * 100) / goldWidth(text, 100));

/** What letting go now would pay, right above the greedy face. */
function drawStake(pen, run, view) {
  const { load } = run.arm; const stake = atStake(run);
  if (load.length && armIsOut(run.arm) && !view.sums.some((sum) => sum.age < 0.34)) {
    const fear = view.danger?.soon < 0.6 ? 5 : 0; const text = `+${commas(stake)}`;
    const high = fitGold(text, 88 + load.length * 5) * (0.8 + 0.2 * view.stake.at); const x = PRICE_X + Math.sin(view.time * 67) * fear;
    say(pen, run.arm.phase === 'reach' ? 'LET GO FOR' : 'YOINK!', PRICE_X, 146, 36, '#ffffff', { align: 0.5, weight: 0.21 });
    gold(pen, text, x, 240, high);
  }
  for (const sum of view.sums) { // on its way to the score
    const t = Math.min(1, Math.max(0, (sum.age - 0.2) / 0.42)); const ease = t * t * (3 - 2 * t);
    const text = `+${commas(sum.paid)}`; const high = fitGold(text, 132) * (1 + 0.16 * Math.max(0, 1 - sum.age / 0.12)) * (1 - 0.62 * ease);
    gold(pen, text, PRICE_X + (190 - PRICE_X) * ease, 226 + (78 - 226) * ease - Math.sin(Math.PI * ease) * 60, high, { hop: (index) => Math.max(0, Math.sin(sum.age * 26 - index * 0.7)) * 10 * (1 - t) });
  }
}

/** While the bite holds everything still, the light goes out around the one who did it. */
function drawCulprit(pen, view) {
  if (!view.culprit) return;
  const age = view.time - view.culprit.at; if (age > 0.75) { view.culprit = null; return; }
  const { danger } = view.culprit; const x = danger === 'chef' ? BELTS_X : view.culprit.x; const y = danger === 'octopus' ? ARM_Y + 60 : ARM_Y; const wide = danger === 'chef' ? 330 : 116;
  const dark = 0.72 * Math.min(1, age / 0.05) * Math.min(1, (0.75 - age) / 0.28); const close = 1 + 1.2 * Math.max(0, 1 - age / 0.14);
  const paint = pen.createRadialGradient(x, y, wide * 0.96 * close, x, y, wide * 1.5 * close); paint.addColorStop(0, 'rgba(8,2,30,0)'); paint.addColorStop(1, `rgba(8,2,30,${dark})`);
  pen.save(); pen.fillStyle = paint; pen.fillRect(-60, 100, 1400, 760);
  pen.globalAlpha = Math.min(1, dark * 1.4); pen.translate(x, y); pen.rotate(age * 2.4); pen.lineCap = 'round';
  for (const [color, width] of [[INK, 20], ['#ffffff', 10]]) { pen.strokeStyle = color; pen.lineWidth = width; pen.setLineDash([wide * 0.62, wide * 0.42 + 0.0001]); pen.beginPath(); pen.arc(0, 0, wide * close, 0, Math.PI * 2); pen.stroke(); }
  pen.restore();
}

/** Slides in along the counter, where it hides nothing that can bite. */
function drawBanner(pen, view) {
  if (!view.banner) return;
  const { big, small, age, gold: rich, middle } = view.banner; const inn = Math.min(1, age / 0.16); const out = Math.max(0, (age - 1.45) / 0.25);
  if (middle) { shout(pen, big, BELTS_X, 400, 170, { face: '#ffe36a', side: '#b85a00', turn: -0.04, grow: 0.5 + 0.5 * inn }); if (small) shout(pen, small, BELTS_X, 520, 44, { face: '#ffffff', side: '#3a22d8', turn: -0.04, grow: inn }); return; }
  pen.save(); pen.translate(-(1 - inn) * 820 - out * out * 820, 0);
  pen.beginPath(); pen.moveTo(-10, 690); pen.lineTo(BELT_RIGHT + 2, 676); pen.lineTo(BELT_RIGHT - 26, 802); pen.lineTo(-10, 802); pen.closePath();
  pen.fillStyle = rich ? '#7a2c00' : '#1a0f66'; pen.fill(); pen.strokeStyle = rich ? '#ffd84a' : '#7f8cff'; pen.lineWidth = 6; pen.stroke();
  const [tall, low] = [50, 38]; const wide = measure(big, tall, 0.27); const room = BELT_RIGHT - 82 - wide; const size = Math.min(low, (low * room) / measure(small, low, 0.23));
  shout(pen, big, 30 + wide / 2, 742, tall, { face: '#ffffff', side: rich ? '#b85a00' : '#3a22d8', turn: -0.018 });
  shout(pen, small, 62 + wide + measure(small, size, 0.23) / 2, 737, size, { face: '#ffe36a', side: rich ? '#b85a00' : '#3a1a90', turn: -0.018, weight: 0.23 });
  pen.restore();
}

/** `hint` is 'hold', 'let go' or nothing. */
export function drawPlay(pen, run, view, { hud = 1, hint = '', cat = true } = {}) {
  const { feel } = view; const [dx, dy] = shaken(feel);
  pen.save(); pen.translate(dx, dy);
  if (view.before && view.change < 1) { drawRoom(pen, view.before); pen.save(); pen.globalAlpha = view.change; drawRoom(pen, view.night); pen.restore(); } else drawRoom(pen, view.night);
  drawBelts(pen, run.belts, view.night, { time: view.time });
  if (isLastRush(run) && !run.over) drawCountdown(pen, secondsLeft(run));
  if (run.sword) drawSwordLane(pen, run.sword, view.time);
  drawTrails(pen, run); drawRiders(pen, run, view);
  const near = (rider) => rider.kind === 'snapper' && Math.abs(rider.y - ARM_Y) < 150 * BIG && armCrosses(run.arm, beltX(rider.belt)) || rider.bit;
  for (const rider of run.riders) if (rider.kind === 'snapper' && !near(rider)) for (const layer of ['fish', 'teeth']) drawSnapper(pen, rider, run.belts[rider.belt].way, run.moved, view.time, layer);
  if (run.octopus) drawOctopus(pen, run.octopus, view.time);
  if (run.chef) drawChefHimself(pen, run.chef, view.time);
  for (const rider of run.riders) if (near(rider)) drawSnapper(pen, rider, run.belts[rider.belt].way, run.moved, view.time, 'fish');
  const squash = view.squash.at;
  if (cat) drawCat(pen, CAT_AT[0], CAT_AT[1], CAT_SIZE, faceNow(view, run), view.time, { tilt: -0.05 + view.tilt.at * 0.05, tall: squash, wide: 2 - squash });
  const hurt = run.lives < 3;
  const hot = heatOnArm(run);
  drawArm(pen, view.line, 1.12, hot);
  drawHaul(pen, run, view);
  heatGlow(pen, hot, view);
  drawPaw(pen, view.line, { hurt, size: 1.02, grab: run.arm.phase === 'yoink' ? 1 : 0 });
  if (run.octopus) drawTurns(pen, run.octopus, armHeightAt(view.line, run.octopus.x), view.time);
  for (const rider of run.riders) if (near(rider)) drawSnapper(pen, rider, run.belts[rider.belt].way, run.moved, view.time, 'teeth');
  if (run.sword) drawSwordfish(pen, run.sword, view.time);
  drawTimes(pen, run, view);
  if (run.chef) { drawChef(pen, run.chef, view.time); if (!run.chef.down && !run.over) shout(pen, 'HIDE!', 440, ARM_Y + 188, 96, { face: '#ffffff', side: '#e01230', grow: 1.035 + 0.035 * Math.sin(view.time * 30), turn: -0.04 }); }
  const { clock } = run; const prices = clock < 40 ? 1 - Math.min(1, Math.max(0, clock - 9)) : isLastRush(run) ? 1 - Math.min(1, Math.max(0, clock - 55)) : 0; // when they are news
  drawCounter(pen, view.night, { prices, pay: payRate(run), lit: armIsOut(run.arm) ? run.belts.filter((_, belt) => armCrosses(run.arm, beltX(belt))).length : 0 });
  put(pen, 'cat-grip', GRIP_AT[0], GRIP_AT[1], 0, GRIP_SIZE);
  drawBits(pen, feel);
  drawCulprit(pen, view);
  if (view.culprit?.danger === 'snapper') for (const rider of run.riders) if (rider.bit) drawSnapper(pen, rider, 1, run.moved, view.time, 'teeth');
  drawStake(pen, run, view);
  drawBanner(pen, view);
  drawWords(pen, feel);
  pen.restore();
  drawFlash(pen, feel);
  if (hud) { pen.save(); pen.translate(0, -150 * (1 - hud) ** 2); drawHud(pen, run, view.shown, { hop: view.hop, time: view.time, lost: view.lost }); pen.restore(); }
  if (hint) drawHint(pen, hint, view.time);
}

function drawHint(pen, hint, time) {
  if (hint === 'hold') {
    const down = Math.sin(time * 5) > -0.3 ? 5 : 0;
    put(pen, 'key', PRICE_X, 226 + down, 0, 1); say(pen, 'SPACE', PRICE_X, 208 + down, 36, '#3a1238', { align: 0.5, thicker: 0, weight: 0.24 }); say(pen, 'HOLD', PRICE_X, 134, 46, '#ffffff', { align: 0.5, weight: 0.22 });
  } else shout(pen, 'LET GO!', PRICE_X - 4, 744, 66, { face: '#ffe36a', side: '#b85a00', grow: 1 + 0.08 * Math.sin(time * 14), turn: -0.03 });
}
