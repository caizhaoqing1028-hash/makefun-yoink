// Draws a run while it is being played, and turns what happens in it into faces, jolts, words and sound.
import { ARM_Y, BELT_LEFT, BELT_RIGHT, BELT_WIDE, beltX, BIG, HIGH, PAW_HOME, WIDE } from './sushi-bar.js';
import { atStake, paceOf } from './a-60-second-run.js';
import { isLastRush, payRate, secondsLeft } from './last-10-seconds-pay-double.js';
import { armCrosses, armIsOut } from './longer-arm-bigger-haul-bigger-risk.js';
import { mostUrgent, nextTimes, strikesOn } from './a-close-call-doubles-the-haul.js';
import { FLOORS, LEVELS } from './5-levels-each-faster-new-dangers.js';
import { TOYS, drawBlaze, drawBubbles, drawCapsule, drawFrost, drawMagnet, drawRocket, drawToyClock, isSafe, isToy } from './6-power-ups-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';
import { bitesIn, drawSnapper } from './danger-1-snapper.js';
import { drawSwordLane, drawSwordfish } from './danger-2-swordfish.js';
import { drawOctopus, drawTurns } from './danger-3-octopus.js';
import { chopsIn, drawChef, drawChefHimself } from './danger-4-chef.js';
import { drawBomb, drawRidingBomb, fuseSeconds } from './danger-5-bomb.js';
import { drawSearchlight } from './danger-6-searchlight.js';
import { drawMamaAwake, drawMamaEyes, drawMamaLook, drawMamaTeeth, faceOf, wakesIn } from './danger-7-mama.js';
import { armHeightAt, armLine, drawArm, drawFire, drawPaw, shadeUnderArm } from './the-arm.js';
import { COUNTER_Y, LIT_VAULT, PLACES, drawCounter, drawCountdown, drawPrices, drawTower } from './8-floors-from-sushi-bar-to-golden-vault.js';
import { FEELINGS, drawCat, fatness } from './cat.js';
import { RANKS, rankOf } from './ranks.js';
import { putCutout, gradient, put, shine } from './neon-ink.js';
import { INK, commas, drawWords, gold, goldWidth, measure, say, shout } from './labels.js';
import { HEARTS_AT, drawHud } from './hud-score-clock-level-lives.js';
import { burst, drawBits, drawFlash, fly, jolt, newFeel, ring, shaken, spring, stepFeel, word } from './hit-stop-squash-flying-rice.js';

export const CAT_AT = [1098, 562];
export const CAT_SIZE = 0.72;
export const MOUTH_AT = [1098, 658];
export const GRIP_AT = [1222, 742];
export const GRIP_SIZE = 0.76;
const PRICE_X = 1062; // the middle of the wall above the cat
const BELTS_X = (BELT_LEFT + BELT_RIGHT) / 2;
/** Words about the arm stay off the cat and off the sum above it. */
const OVER_BELTS = [6, BELT_RIGHT + 60];
export const PICTURES = { gold: 'sushi-gold', gilded: 'sushi-gold', life: 'sushi-life', fried: 'snapper-fried', bomb: 'bomb' };
export const pictureFor = (piece) => PICTURES[piece.kind] ?? (isToy(piece.kind) ? `toy-${piece.kind}` : `sushi-${piece.food ?? 'egg'}`);
/** A fried snapper is modelled as big as a live one. */
const sizeOf = (piece) => (piece.kind === 'fried' ? 0.44 : 1);
/** What a piece glows with, if it is something special. */
const GLOWS = { gold: 'rgba(255,190,40,0.75)', fried: 'rgba(255,190,40,0.75)', gilded: 'rgba(255,190,40,0.55)', life: 'rgba(40,225,255,0.85)' };
for (const kind of Object.keys(TOYS)) GLOWS[kind] = GLOWS.life;
const TRAILS = { snapper: '255,84,50', bomb: '255,84,50', gold: '255,214,90', life: '110,240,255', sushi: '130,170,255', fried: '255,214,90', gilded: '255,214,90' };
/** How long the lift takes to the next level. */
const LIFT_SECONDS = 1.05;
/** From the paw coming home to the first bite. */
const CHEW_AT = 0.17;
/** A toy goes off in the mouth, just after the first bite. */
const TOY_AT = CHEW_AT + 0.06;
/** The fire takes this long to get to a belt. */
const fireAt = (belt) => TOY_AT + 0.12 + (850 - beltX(belt)) / 2600;
const CRIES = { snapper: 'CHOMP!', swordfish: 'STABBED!', octopus: 'TIED UP!', chef: 'CHOPPED!', bomb: 'KABOOM!', searchlight: 'SPOTTED!', mama: 'GOOD MORNING!' };

/** `best` is the score to beat, 0 if there is none yet. */
export function newView(best = 0) {
  return {
    best, record: false, rank: 0, hatted: 9, struck: 9, plates: [], fresh: 0, fat: 0, jackpot: 9, rich: 0, healed: 0, onItsWay: 0, fire: 0, flare: 0, golden: null, goldSince: 0, lesson: 0, paw: PAW_HOME, drift: 0, ring: null, beat: 9,
    feel: newFeel(), time: 0, shown: 0, hop: 0, lost: 0, mood: 'calm', moodUntil: 0, look: [-0.6, 0.1], blink: 0, nextBlink: 2,
    tilt: spring(0, 220, 14), squash: spring(1, 420, 17), lean: spring(0, 240, 16), stake: spring(1, 380, 16), wave: 0, sums: [], banner: null, later: [], place: PLACES.bar, before: null, lift: 1, since: 0, lights: 1, hinted: 0, cold: 0, film: 0, pull: 0, thrust: 0, alarm: 0, blaze: 1, culprit: null, line: armLine(PAW_HOME), used: 0,
  };
}

/** What is closest to biting the arm: in how many seconds, and where to look for it. */
export function dangerIn(run) {
  let [soon, at] = [9, null]; for (const strike of strikesOn(run)) if (strike.soon < soon) { soon = Math.max(0, strike.soon); at = strike.at; }
  return { soon, at };
}

/** How many seconds before it strikes each danger begins to show on the arm, and how far to either side. */
const SHOWS = { snapper: [1.1, 92], bomb: [1.1, 92], searchlight: [0.9, 40], swordfish: [1.15, 92], octopus: [0.85, 56], chef: [1.25, 700] };
/** Where on the arm something is about to strike, and how nearly. The arm shows it in red, and in gold when now is the moment.
 *  Mama is left out: between her teeth the whole arm keeps the cat's own colour, and her face says the rest. */
export function heatOnArm(run, golden = null) {
  return strikesOn(run).filter(({ danger }) => danger !== 'mama').map(({ danger, x, soon, at }) => {
    const [from, half] = SHOWS[danger]; const now = golden?.danger === danger && golden.x === x;
    return { x: at[0], half, golden: now, left: now ? golden.left : 0, heat: now ? 1 : Math.max(0, 1 - Math.max(0, soon) / from) ** 0.7 };
  });
}

/** The same warning over the haul, so that a full arm does not hide it. */
function heatGlow(pen, hot, view) {
  for (const { x, heat, half, golden } of hot) {
    if (heat < 0.15 || half > 200) continue;
    const beat = heat > 0.6 ? 0.82 + 0.18 * Math.sin(view.time * 44) : 1;
    shine(pen, x, armHeightAt(view.line, x), half * (golden ? 1.8 : 1.45), golden ? 'rgba(255,205,50,1)' : 'rgba(255,36,16,1)', Math.min(1, (heat - 0.15) * 1.25) * beat, 0.62);
  }
}

/** A ring closes on the spot that is about to be bitten, a beat for each of its sizes. */
const RING = { beats: 3, shut: 44, beat: 50 };
const ringOf = (left) => RING.shut + RING.beat * left;
/** White, it says wait; it closes on a thin circle, and when it gets there it is gold: let go. When it is shut, so are the
 * teeth. Beside it stands what the close call will multiply the haul by. */
function drawRing(pen, run, view) {
  const { ring: now } = view; if (!now) return;
  const golden = Boolean(view.golden); const pop = golden ? Math.max(0, 1 - (run.moved - view.goldSince) / 0.07) : 0; const y = armHeightAt(view.line, now.x); const whole = now.by === 'mama'; // she wants the whole arm: the ring goes with the paw
  const circle = (size, lines) => { for (const [color, width] of lines) { pen.strokeStyle = color; pen.lineWidth = width; pen.beginPath(); pen.arc(0, 0, whole ? size + 68 : size, 0, Math.PI * 2); pen.stroke(); } };
  pen.save(); if (whole) pen.translate(run.arm.paw - 8, armHeightAt(view.line, run.arm.paw)); else pen.translate(now.x, y);
  if (golden && whole) { shine(pen, 0, 0, 230, 'rgba(255,176,24,0.6)', 1, 1, 'source-over'); circle(ringOf(now.left) + 34 * pop, [['rgba(60,10,60,0.6)', 22], ['#ffb81e', 13], ['#fff3b0', 5]]); } // the paw stands in the light: now
  else if (golden) circle(ringOf(now.left) + 34 * pop, [['rgba(60,20,90,0.55)', 20], ['#ffcf38', 13], ['#fffbe0', 5]]);
  else {
    pen.globalAlpha = Math.min(1, (RING.beats - now.left) * 2.2);
    circle(ringOf(1), [['rgba(40,14,90,0.5)', 8], ['rgba(255,207,56,0.85)', 3]]);
    circle(ringOf(now.left), [['rgba(40,14,90,0.5)', 15], ['#ffffff', 7]]);
  }
  pen.restore();
  if (!view.lesson && !mustHide(run)) shout(pen, `×${nextTimes(run)}`, Math.min(1190, Math.max(62, now.x)), y + now.side * (ringOf(1) + 42), golden ? 74 : 54, { ...(golden ? { face: '#ffe36a', side: '#b85a00' } : { face: '#ffffff', side: '#3a22d8' }), grow: 1 + 0.5 * pop, turn: -0.05, alpha: Math.min(1, (RING.beats - now.left) * 2.2) });
}

/** With Mama in the room there are two faces, and in the dark a paw is hard to find: tags say which of them are yours. */
function drawYou(pen, run, view, seen, where) {
  const tag = (x, y, high, up) => {
    const side = up ? -1 : 1; const tip = y + side * (high * 0.5 + 46); shout(pen, 'YOU', x, y, high, { face: '#9ff6ff', side: '#0b6fd0' });
    pen.beginPath(); pen.moveTo(x - 20, tip - side * 24); pen.lineTo(x + 20, tip - side * 24); pen.lineTo(x, tip); pen.closePath(); pen.lineJoin = 'round';
    pen.strokeStyle = '#1a0a50'; pen.lineWidth = 18; pen.stroke(); pen.strokeStyle = pen.fillStyle = '#7df0ff'; pen.lineWidth = 6; pen.stroke(); pen.fill();
  };
  const bob = Math.sin(view.time * 9) * 4; pen.save(); pen.globalAlpha = seen;
  if (where === 'cat') tag(CAT_AT[0] - 26, 775 + bob * 0.5, 46, true);
  else { pen.globalAlpha *= Math.min(1, Math.max(0, (720 - run.arm.paw) / 100)); tag(Math.max(92, run.arm.paw - 8), armHeightAt(view.line, run.arm.paw) - 209 + bob, 66, false); } // at home everybody can see whose paw it is
  pen.restore();
}

/** The first time, everything else goes dark and the words stand right next to it. */
function drawLesson(pen, hot, view) {
  const spot = hot.find((one) => one.golden); if (!spot || !view.lesson) return;
  const above = view.golden.at[1] < ARM_Y - 4; const x = Math.min(1000, Math.max(400, spot.x));
  const dark = pen.createRadialGradient(spot.x, ARM_Y, 110, spot.x, ARM_Y, 620); dark.addColorStop(0, 'rgba(8,2,40,0)'); dark.addColorStop(0.4, 'rgba(8,2,40,0.5)'); dark.addColorStop(1, 'rgba(8,2,40,0.72)');
  pen.save(); pen.globalAlpha = view.lesson; pen.fillStyle = dark; pen.fillRect(0, 0, WIDE, HIGH); pen.restore();
  shout(pen, 'LET GO!', x, ARM_Y + (above ? 168 : -168), 100, { face: '#ffe36a', side: '#b85a00', grow: 1 + 0.06 * Math.sin(view.time * 16), turn: -0.03, alpha: view.lesson });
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
      if (event.kind === 'gilded') burst(feel, 'star', event.x, ARM_Y, 5, { speed: 380, life: 0.5 });
      if (event.kind === 'gold' && !event.row) { burst(feel, 'star', event.x, ARM_Y, 12, { speed: 460, life: 0.7 }); ring(feel, event.x, ARM_Y, '#ffe36a', 170); feel.words = feel.words.filter((other) => !other.rich); word(feel, 'GOLD!', event.x, ARM_Y - 96, 54, { face: '#ffe36a', side: '#b85a00', life: 0.7, rich: true }); }
      if (event.kind === 'life' || isToy(event.kind)) { burst(feel, isToy(event.kind) ? 'bubble' : 'gleam', event.x, ARM_Y, 14, { speed: 520, life: 0.6 }); ring(feel, event.x, ARM_Y, '#8ff6ff', 210); }
      if (isToy(event.kind)) word(feel, 'GOT IT!', event.x, ARM_Y - 100, 56, { within: OVER_BELTS, face: '#8ff6ff', side: '#0a4fc0', turn: -0.04, life: 0.7 });
      view.stake.kick(5);
      break;
    }
    case 'life': { // up to its place among the others
      const place = HEARTS_AT[0] + (event.lives - 1) * HEARTS_AT[2]; fly(feel, 'sushi-life', [PAW_HOME, ARM_Y - 20], [place, 96], { time: 0.42, size: 1.3, small: 0.7 });
      view.onItsWay += 1; view.later.push({ at: view.time + 0.36, act: () => { view.onItsWay -= 1; view.healed = 1; burst(feel, 'gleam', place, 128, 16, { speed: 520, up: 0, life: 0.6 }); } });
      word(feel, '+1 LIFE!', PRICE_X - 6, ARM_Y - 96, 64, { face: '#8ff6ff', side: '#0a4fc0', turn: -0.04, life: 1.0, rise: 26 });
      break;
    }
    case 'toy-over': {
      if (event.kind === 'ice') { jolt(feel, 5); for (const rider of run.riders) if (rider.kind === 'snapper') burst(feel, 'chip', beltX(rider.belt), rider.y, 12, { speed: 420, up: 160, life: 0.6 }); }
      break;
    }
    case 'pop': {
      ring(feel, event.x, ARM_Y, '#ffffff', 300); burst(feel, 'bubble', event.x, ARM_Y, 26, { speed: 620, life: 0.7 }); jolt(feel, 9, 0.24, '#d8ffff'); view.flare = 1;
      word(feel, `POP! ×${event.times}`, event.x, ARM_Y - 130, 88, { within: OVER_BELTS, face: '#ffe36a', side: '#0a7fd8', turn: -0.06, life: 0.95, rise: 46 }); setMood(view, 'star', 0.5); view.tilt.kick(2.6); view.squash.kick(-2.4);
      break;
    }
    case 'jackpot': {
      view.jackpot = 0; view.stake.kick(14); jolt(feel, 14, 0.3, '#ffd84a');
      for (const rider of run.belts.keys()) { burst(feel, 'star', beltX(rider), ARM_Y, 9, { speed: 620, up: 260, life: 0.8 }); ring(feel, beltX(rider), ARM_Y, '#ffe36a', 190); }
      break;
    }
    case 'let-go':
      if (view.ring && !view.golden && view.ring.left < 2 && event.count > 1 && !run.row && (view.hinted += 1) <= 3) word(feel, 'TOO SOON', view.ring.x, ARM_Y + view.ring.side * 130, 46, { within: OVER_BELTS, face: '#dfe4ff', side: '#3a22d8', turn: -0.04, life: 0.6, rise: 0 });
      view.tilt.kick(2.6); view.squash.kick(-2.4); view.wave = Math.min(16, 5 + event.count * 2); break;
    case 'eat': {
      const { count, paid, close, pieces } = event;
      // the haul flies off the paw into an open mouth, and only then does the cat get to chew
      pieces.slice(-9).forEach((piece, index) => fly(feel, pictureFor(piece), [PAW_HOME + 20 - index * 5, ARM_Y - 6 - index * 13], MOUTH_AT, { delay: index * 0.022, time: 0.15, size: 0.84 * BIG * sizeOf(piece), small: 0.3 * sizeOf(piece) }));
      view.sums.push({ paid, age: 0, close });
      setMood(view, 'gulp', CHEW_AT + 0.05);
      view.later.push({ at: view.time + CHEW_AT, act: () => {
        burst(feel, 'rice', MOUTH_AT[0] - 20, MOUTH_AT[1] - 6, 4 + Math.min(20, count * 3), { speed: 460, up: 240, life: 0.6 });
        if (count > 2) burst(feel, 'star', MOUTH_AT[0], MOUTH_AT[1] - 30, Math.min(24, count * 3), { speed: 680, up: 280, life: 0.7 });
        view.squash.kick(-4 - Math.min(6, count)); view.tilt.kick(1.4); jolt(feel, Math.min(12, 2 + count * 1.4));
        setMood(view, close ? 'relief' : count >= 7 ? 'star' : 'full', close ? 0.6 : 0.42 + Math.min(0.3, count * 0.03));
      } });
      if (pieces.some((piece) => piece.kind === 'bomb')) view.later.push({ at: view.time + CHEW_AT + 0.16, act: () => { // down it went, and there it goes off
        view.squash.kick(11); jolt(feel, 13, 0.16, '#ffb060'); setMood(view, 'burp', 0.5); view.hear?.({ type: 'swallowed' }); ring(feel, MOUTH_AT[0], MOUTH_AT[1] - 40, '#ffb060', 260);
        for (const ear of [-118, 118]) burst(feel, 'smoke', CAT_AT[0] + ear, CAT_AT[1] - 190, 9, { speed: 210, up: 330, life: 0.9 }); burst(feel, 'smoke', MOUTH_AT[0] - 30, MOUTH_AT[1] - 20, 10, { speed: 260, up: 60, life: 0.8 });
      } });
      if (count >= 9) view.later.push({ at: view.time + 0.95, act: () => { // that was a lot of rice
        if (view.danger?.soon < 1) return; // but this is no time for manners
        setMood(view, 'burp', 0.5); view.squash.kick(6); view.hear?.({ type: 'burp', count }); word(feel, 'BURP!', MOUTH_AT[0] - 96, MOUTH_AT[1] - 150, 44, { face: '#ffffff', side: '#0a8fd8', turn: -0.12, life: 0.7, rise: 34 });
      } });
      break;
    }
    case 'close': {
      const hot = event.times - 2; ring(feel, event.x, ARM_Y, hot ? '#ffe36a' : '#ffffff', 260 + hot * 40); jolt(feel, 5 + hot * 2, 0.18 + hot * 0.04, hot ? '#ffd84a' : '#ffffff'); view.flare = 1;
      if (hot) burst(feel, 'spark', event.x, ARM_Y, 10 + hot * 8, { speed: 620, life: 0.6 });
      word(feel, `CLOSE! ×${event.times}`, event.x, ARM_Y - 130, 72 + hot * 9, { within: OVER_BELTS, face: '#ffe36a', side: '#5a1fd0', turn: -0.07, life: 0.8, rise: 46 });
      setMood(view, 'terror', 0.3);
      break;
    }
    case 'cooled': burst(feel, 'smoke', view.paw - 10, ARM_Y - 60, 9, { speed: 150, up: 150, life: 0.75 }); break;
    case 'bite': {
      jolt(feel, 26, 0.5, '#ff2a1a'); view.lost = 1; view.struck = 0; view.culprit = { x: event.x, danger: event.danger, at: view.time };
      burst(feel, 'ember', event.x, ARM_Y, 26, { speed: 760, life: 0.8 }); ring(feel, event.x, ARM_Y, '#ff4a30', 330);
      for (const piece of event.dropped) burst(feel, 'piece', piece.x, ARM_Y, 1, { speed: 620, up: 520, life: 1.3, picture: pictureFor(piece), size: 0.8 * BIG * sizeOf(piece) });
      if (event.danger === 'bomb') { jolt(feel, 34, 0.6, '#fff0c0'); burst(feel, 'smoke', event.x, ARM_Y, 26, { speed: 520, up: 120, life: 1.1 }); burst(feel, 'spark', event.x, ARM_Y, 22, { speed: 1100, life: 0.6 }); ring(feel, event.x, ARM_Y, '#ffd84a', 520); }
      word(feel, CRIES[event.danger], event.x, ARM_Y - 150, 96, { within: OVER_BELTS, face: '#ffffff', side: '#e01230', turn: 0.05, life: 1.25, rise: 20 });
      setMood(view, 'scream', 0.95);
      break;
    }
    case 'level': view.fresh = 1; view.before = view.place; view.place = PLACES[run.floors[event.level]]; view.lift = 0; view.since = 0; view.banner = { big: `LEVEL ${event.level + 1}`, small: FLOORS[run.floors[event.level]].adds, age: 0 }; jolt(feel, 5); break;
    case 'last-rush': view.fresh = 1; view.place = LIT_VAULT; view.lights = 0; view.banner = { big: 'LAST 10!', small: 'FOOD PAYS DOUBLE', age: 0, gold: true }; jolt(feel, 8, 0.4, '#ffd84a'); break;
    case 'turn': burst(feel, 'spark', beltX(event.belt), ARM_Y, 18, { speed: 700, life: 0.5 }); break;
    default: break;
  }
}

/** A toy is home and does what it does: it says so on the counter, and there is no missing it. */
function toyGoesOff(view, run, kind) {
  const { feel } = view; const { shout: big, tells } = TOYS[kind];
  view.banner = { big, small: tells, age: 0, toy: true }; view.squash.kick(6);
  if (kind === 'ice') { jolt(feel, 9, 0.3, '#c8f6ff'); for (let belt = 0; belt < run.belts.length; belt += 1) burst(feel, 'chip', beltX(belt), 300 + belt * 60, 9, { speed: 560, up: 120, life: 0.8 }); setMood(view, 'happy', 0.7); }
  if (kind === 'bubble') { burst(feel, 'bubble', PAW_HOME, ARM_Y, 30, { speed: 420, up: 60, life: 1.1 }); setMood(view, 'burp', 0.6); }
  if (kind === 'magnet') { ring(feel, PAW_HOME - 40, ARM_Y, '#8ff6ff', 420); jolt(feel, 6); setMood(view, 'star', 0.7); }
  if (kind === 'rocket') { ring(feel, PAW_HOME, ARM_Y, '#ffcf5a', 380); burst(feel, 'smoke', PAW_HOME + 30, ARM_Y + 20, 16, { speed: 360, up: 40, life: 0.8 }); jolt(feel, 12, 0.2, '#ffe0a0'); setMood(view, 'fire', 0.5); }
  if (kind === 'lucky') { jolt(feel, 8, 0.3, '#ffe36a'); setMood(view, 'star', 0.9); for (const rider of run.riders) if (rider.kind === 'gilded') burst(feel, 'star', beltX(rider.belt), rider.y, 5, { speed: 360, up: 160, life: 0.6 }); }
  if (kind === 'wasabi') { view.blaze = 0; jolt(feel, 20, 0.3, '#d8ff6a'); setMood(view, 'fire', 0.8); for (const rider of run.riders) if (rider.kind === 'fried') view.later.push({ at: view.time + fireAt(rider.belt) - TOY_AT, act: () => { burst(feel, 'star', beltX(rider.belt), rider.y, 8, { speed: 420, up: 180, life: 0.6 }); ring(feel, beltX(rider.belt), rider.y, '#ffe36a', 170); } }); }
}

/** A new hat drops out of the air, every bit of loot makes it hop, and a bite knocks it head over heels. */
function hatInTheAir(view) {
  const drop = Math.max(0, 1 - view.hatted / 0.24) ** 2; const knock = Math.min(1, Math.max(0, (view.struck - 0.1) / 0.8));
  return { air: 340 * drop + 230 * Math.sin(Math.PI * knock) + 30 * Math.sin(Math.PI * view.hop), flip: 0.6 * drop + Math.PI * 2 * knock * knock * (3 - 2 * knock) };
}

/** The score has gone past something: the next rank, or the best night so far. It is said on the counter, out of the way. */
function callOut(view, hear) {
  const rank = rankOf(view.shown);
  if (rank > view.rank) { view.rank = rank; view.plates.push({ text: `${RANKS[rank][1]}!`, age: 0 }); view.hatted = 0; view.squash.kick(4); hear({ type: 'hat' }); if (!(view.danger?.soon < 1)) setMood(view, 'happy', 0.6); }
  if (view.best && !view.record && view.shown > view.best) { view.record = true; view.plates.push({ text: 'NEW BEST!', age: 0 }); }
  const [plate] = view.plates; if (!plate || view.banner) return;
  if (!plate.age) hear({ type: 'plate', rank: view.rank, record: plate.text === 'NEW BEST!' });
}

export function stepView(view, run, dt, hear = () => {}) {
  view.hear = hear;
  for (const event of run.events) {
    if (event.type === 'toy') { view.later.push({ at: view.time + TOY_AT, act: () => { if (run.over) return; toyGoesOff(view, run, event.kind); hear(event, run); } }); continue; } // first it has to go down
    feelEvent(view, run, event); hear(event, run);
  }
  run.events.length = 0;
  view.time += dt; stepFeel(view.feel, dt * Math.max(0.04, paceOf(run)), dt);
  view.tilt.step(dt); view.squash.step(dt); view.lean.step(dt); view.stake.step(dt);
  view.since += dt; view.lift = Math.min(1, view.lift + dt / LIFT_SECONDS); view.lights = Math.min(1, view.lights + dt * 2.2); view.wave *= Math.exp(-dt * 9); view.lost = Math.max(0, view.lost - dt * 1.6); view.healed = Math.max(0, view.healed - dt * 2.2);
  for (let index = 0; index < view.later.length; index += 1) if (view.time >= view.later[index].at) { view.later.splice(index, 1)[0].act(); index -= 1; }
  if (view.banner) { view.banner.age += dt; if (view.banner.age > 1.7) view.banner = null; } else if (view.plates.length) { view.plates[0].age += dt; if (view.plates[0].age > 1.8) view.plates.shift(); }
  for (let index = view.sums.length - 1; index >= 0; index -= 1) { const sum = view.sums[index]; sum.age += dt; if (sum.age > 0.62) { view.sums.splice(index, 1); view.hop = 1; } }
  const waiting = view.sums.reduce((total, sum) => total + sum.paid, 0); const target = run.score - waiting;
  view.shown = view.shown < target ? Math.min(target, view.shown + Math.max(60, (target - view.shown) * 14) * dt + (target - view.shown > 5 ? 0 : 5)) : target;
  view.hop = Math.max(0, view.hop - dt * 3.4);
  callOut(view, hear); view.hatted += dt; if (view.rank && view.struck < 0.9 && view.struck + dt >= 0.9) hear({ type: 'hat', back: true }); view.struck += dt;
  view.fire += (run.dares - view.fire) * Math.min(1, dt * (run.dares > view.fire ? 14 : 7)); view.flare = Math.max(0, view.flare - dt * 2.4);
  const pace = (run.arm.paw - view.paw) / Math.max(dt, 0.001); view.paw = run.arm.paw; view.drift += (Math.max(-120, Math.min(50, -pace * 0.05)) - view.drift) * Math.min(1, dt * 20);
  const { toys } = run; const drawn = (at, on, pace) => at + ((on ? 1 : 0) - at) * Math.min(1, dt * pace);
  if (mustHide(run)) view.strikes = run.chef && !run.chef.down ? ['CHEF CHOPS', chopsIn(run.chef)] : ['MAMA BITES', wakesIn(run)];
  view.alarm = drawn(view.alarm, mustHide(run), 16); view.cold = drawn(view.cold, toys.on === 'ice', 9); view.film = drawn(view.film, toys.bubble, 12); view.pull = drawn(view.pull, toys.on === 'magnet', 12); view.thrust = drawn(view.thrust, toys.on === 'rocket', 12); view.blaze = Math.min(1, view.blaze + dt / 0.75);
  view.fresh = Math.max(0, view.fresh - dt * 1.1); view.jackpot += dt; view.rich += ((run.row ? 1 : 0) - view.rich) * Math.min(1, dt * 6);
  view.fat += (fatness(run.eaten) - view.fat) * Math.min(1, dt * 5);
  // blinking and looking
  view.nextBlink -= dt; if (view.nextBlink < 0) { view.blink = 0.14; view.nextBlink = 1.6 + Math.abs(Math.sin(view.time * 9.1)) * 2.4; } view.blink = Math.max(0, view.blink - dt);
  const { golden } = run; if (golden && !view.golden) { view.goldSince = run.moved; view.stake.kick(9); hear({ type: 'golden', x: golden.at[0], times: nextTimes(run), lesson: run.lessons }); } view.golden = golden; view.lesson = golden && run.lessons ? Math.min(1, view.lesson + dt * 9) : 0;
  const danger = dangerIn(run); const goal = danger.at && danger.soon < 1.6 ? danger.at : [run.arm.paw, ARM_Y];
  const away = Math.hypot(goal[0] - CAT_AT[0], goal[1] - CAT_AT[1]) || 1; const wish = [((goal[0] - CAT_AT[0]) / away) * 0.95, ((goal[1] - CAT_AT[1]) / away) * 0.9];
  for (const axis of [0, 1]) view.look[axis] += (wish[axis] - view.look[axis]) * Math.min(1, dt * 14);
  view.danger = danger;
  // the ring that closes, and the beat it closes to: tock, tock, and on the third it turns gold
  const next = mostUrgent(run); const beat = next && next.left > 0 ? Math.ceil(next.left) : 9; if (beat < view.beat && (beat === 2 || beat === 3)) hear({ type: 'count', beat, x: next.at[0], times: nextTimes(run) }); view.beat = beat;
  view.ring = beat <= RING.beats ? { by: next.danger, x: next.at[0], left: next.left, side: next.danger === 'snapper' ? run.belts[next.rider.belt].way : next.danger === 'swordfish' ? 1 : -1 } : null;
  view.line = armLine(run.arm.paw, { sag: Math.min(16, run.arm.load.length * 2.4), wave: view.wave, time: view.time, lift: run.arm.phase === 'home' ? Math.sin(view.time * 3.2) * 5 : 0 });
}

/** The face that goes with what is going on. */
function faceNow(view, run) {
  const { arm } = run; const out = armIsOut(arm); const { soon } = view.danger ?? { soon: 9 };
  let mood = 'hunting';
  if (view.time < view.moodUntil) mood = view.mood === 'scream' ? 'terror' : view.mood;
  else if (!out && run.mama?.stares > 0) mood = 'innocent';
  else if (out && (soon < 0.3 || run.mama?.wakes < 1.5)) mood = 'terror';
  else if (out && soon < 0.75) mood = 'alarmed';
  else if (out && arm.load.length >= 2) mood = 'greedy';
  else if (!out) mood = 'calm';
  const face = { ...FEELINGS[mood], look: view.look, blink: view.blink > 0 && mood !== 'terror' ? Math.sin((view.blink / 0.14) * Math.PI) : 0 };
  if (mood === 'greedy') face.pupil = Math.min(1.62, 1.2 + arm.load.length * 0.07);
  return face;
}

/** Lines that hang in the air behind everything the belts carry: the faster the belts, the longer the lines. */
function drawTrails(pen, run) {
  const { belt } = LEVELS[run.level]; pen.save(); pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round'; pen.lineWidth = 7;
  for (const rider of run.riders) {
    const bites = rider.kind === 'snapper'; if (rider.done || bites && rider.y < 0) continue;
    const { way } = run.belts[rider.belt]; const color = TRAILS[rider.kind] ?? TRAILS.life;
    for (const [aside, start, share] of [[-50, 62, 0.75], [0, 84, 1], [50, 62, 0.6]]) {
      const x = beltX(rider.belt) + aside; const from = rider.y - way * start; const to = from - way * (belt - 90) * share;
      const paint = pen.createLinearGradient(0, from, 0, to); paint.addColorStop(0, `rgba(${color},0.62)`); paint.addColorStop(1, `rgba(${color},0)`);
      pen.strokeStyle = paint; pen.beginPath(); pen.moveTo(x, from); pen.lineTo(x, to); pen.stroke();
    }
  }
  pen.restore();
}

/** The row of gold lights up its whole width, belt by belt, so that it is one thing from far away. */
function drawGoldRow(pen, run, view) {
  pen.save(); pen.globalCompositeOperation = 'lighter';
  for (const rider of run.riders) {
    if (!rider.row) continue;
    const past = ((rider.y - ARM_Y) * run.belts[rider.belt].way - 50) / 70; pen.globalAlpha = (0.8 + 0.2 * Math.sin(view.time * 20)) * (1 - 0.8 * Math.min(1, Math.max(0, past)));
    pen.fillStyle = gradient(pen, 0, rider.y - 92, 0, rider.y + 92, 'rgba(255,170,20,0)', 'rgba(255,186,40,0.72)', 'rgba(255,170,20,0)'); pen.fillRect(beltX(rider.belt) - BELT_WIDE / 2, rider.y - 92, BELT_WIDE, 184);
  }
  pen.restore();
}

export function drawRiders(pen, run, view) {
  for (const rider of run.riders) {
    if (rider.kind === 'snapper') continue;
    if (rider.kind === 'fried' && run.moved - rider.changedAt < fireAt(rider.belt)) { for (const layer of ['fish', 'teeth']) drawSnapper(pen, rider, run.belts[rider.belt].way, run.moved, view.time, layer); continue; } // the fire is on its way
    const x = beltX(rider.belt); const bob = Math.sin(view.time * 5 + rider.id) * 0.03;
    const past = ((rider.y - ARM_Y) * (run.belts[rider.belt].way) - 50) / 70; // out of reach, and it looks it
    pen.save(); if (rider.kind === 'bomb') pen.globalAlpha = 1; // what can hurt is never faded
    pen.globalAlpha *= 1 - 0.68 * Math.min(1, Math.max(0, past));
    if (rider.kind === 'bomb') { drawRidingBomb(pen, rider, view.time); pen.restore(); continue; }
    if (isToy(rider.kind)) { drawCapsule(pen, x, rider.y, view.time); put(pen, pictureFor(rider), x, rider.y, Math.sin(view.time * 3 + rider.id) * 0.16, 0.6 * BIG * (1 + 0.05 * Math.sin(view.time * 9))); twinkle(pen, x, rider.y, view.time); pen.restore(); continue; }
    put(pen, 'plate', x, rider.y, 0, 0.86 * BIG);
    const glow = GLOWS[rider.kind]; if (glow) shine(pen, x, rider.y, 110 * BIG, glow);
    const turned = rider.kind === 'gilded' ? run.moved - (rider.changedAt ?? -9) : 9; // a hop when the gold gets there
    const beat = turned < 0.3 ? 1 + 0.45 * Math.sin((Math.PI * turned) / 0.3) : rider.kind === 'life' ? 1 + 0.12 * Math.max(0, Math.sin(view.time * 9)) ** 3 : 1;
    put(pen, pictureFor(rider), x, rider.y - 3, bob, 0.92 * BIG * beat * sizeOf(rider));
    if (glow) twinkle(pen, x, rider.y, view.time);
    pen.restore();
  }
}

export function twinkle(pen, x, y, time) {
  pen.save(); pen.globalCompositeOperation = 'lighter'; pen.fillStyle = '#fffbe0';
  for (let index = 0; index < 3; index += 1) { const beat = Math.max(0, Math.sin(time * 5 + index * 2.1)); const [dx, dy] = [[-44, -30], [40, -36], [30, 26]][index]; const size = 15 * beat; pen.beginPath(); for (let point = 0; point < 8; point += 1) { const r = point % 2 ? size * 0.22 : size; pen.lineTo(x + dx + Math.cos((point * Math.PI) / 4) * r, y + dy + Math.sin((point * Math.PI) / 4) * r); } pen.fill(); }
  pen.restore();
}

/** The haul rides on top of the arm as a tidy row, each piece near the belt it came from. It is smaller than on the belt and sits high, so that the whole arm shows, all the way from the shoulder to the paw. */
const ON_ARM = 0.57 * BIG; const SEAT = 50;
function rowOf(load, paw) {
  const row = load.map((piece) => ({ piece, x: piece.x })).sort((a, b) => a.x - b.x); const from = Math.min(paw + 96, BELT_RIGHT - 50); const to = BELT_RIGHT + 6;
  const gap = Math.min(116, (to - from) / Math.max(1, row.length - 1));
  for (let round = 0; round < 12; round += 1) {
    for (let index = 1; index < row.length; index += 1) { const lack = gap - (row[index].x - row[index - 1].x); if (lack > 0) { row[index].x += lack / 2; row[index - 1].x -= lack / 2; } }
    row.forEach((spot, index) => { spot.x = Math.min(to - (row.length - 1 - index) * gap, Math.max(from + index * gap, spot.x)); });
  }
  return row;
}

function drawHaul(pen, run, view) {
  for (const { piece, x: goal } of rowOf(run.arm.load, run.arm.paw)) {
    const age = run.moved - piece.stuckAt; const pop = 1 + 0.3 * Math.max(0, 1 - age / 0.1); // it snaps on: three frames and it lies there
    piece.at = piece.at === undefined || run.arm.phase === 'yoink' ? goal : piece.at + (goal - piece.at) * 0.22; const x = piece.at;
    const height = armHeightAt(view.line, x) + (piece.y - ARM_Y) * Math.max(0, 1 - age / 0.045);
    if (piece.kind === 'bomb') { drawBomb(pen, x, height - SEAT, 0.68 * BIG * pop, view.time, { left: Math.max(0, (piece.fuse ?? 9) / fuseSeconds(run)) > 1 ? 1 : Math.max(0, piece.fuse / fuseSeconds(run)), id: piece.look }); continue; }
    if (GLOWS[piece.kind]) shine(pen, x, height - SEAT, 100, GLOWS[piece.kind]);
    putCutout(pen, pictureFor(piece), x, height - SEAT, Math.sin(piece.stuckAt * 40) * 0.09, ON_ARM * pop * sizeOf(piece), ON_ARM * (2 - pop) * sizeOf(piece));
  }
}

/** As tall as wished, but never wider than the space above the cat. */
const fitGold = (text, wish) => Math.min(wish, (392 * 100) / goldWidth(text, 100));

/** What letting go now would pay, right above the greedy face. */
/** The chef is about to chop everything, or Mama to see everything: there is one thing to do, and no other word on the screen. */
const mustHide = (run) => !run.over && Boolean(run.chef && !run.chef.down && chopsIn(run.chef) > 0 || run.mama?.wakes < Infinity);
function shoutHide(pen, run, view) {
  if (view.sums.length) return; // the money is on its way to the score: that comes first
  const pop = view.golden ? Math.max(0, 1 - (run.moved - view.goldSince) / 0.12) : 0; const look = { face: '#ffffff', side: '#e01230', turn: -0.03 }; // white and red, so that nobody takes it for part of the prize
  shout(pen, run.arm.phase === 'reach' ? 'LET GO!' : 'HIDE!', PRICE_X - 12, 199, 80, { ...look, grow: 1.02 + 0.03 * Math.sin(view.time * 30) + 0.16 * pop });
  if (run.arm.load.length) { const words = `OR LOSE ${commas(atStake(run))}!`; shout(pen, words, PRICE_X - 6, 291, Math.min(46, (46 * 376) / measure(words, 46, 0.27)), look); }
}

function drawStake(pen, run, view) {
  const { load } = run.arm; const stake = atStake(run);
  if (load.length && armIsOut(run.arm) && view.alarm < 1 && !view.sums.some((sum) => sum.age < 0.34)) { // when there is nothing for it but to let go, shoutHide says what is at stake
    const fear = view.danger?.soon < 0.6 ? 5 : 0; const text = `+${commas(stake)}`; const high = fitGold(text, 88 + load.length * 5) * (0.8 + 0.2 * view.stake.at); pen.save(); pen.globalAlpha = 1 - view.alarm;
    if (view.jackpot < 1.1) shout(pen, 'JACKPOT!', PRICE_X, 164, 52, { face: '#ffe36a', side: '#b85a00', turn: -0.03, grow: 1 + 0.4 * Math.max(0, 1 - view.jackpot / 0.14) + 0.03 * Math.sin(view.time * 30) });
    else say(pen, view.golden ? 'LET GO NOW!' : run.arm.phase === 'reach' ? isSafe(run) ? `ALL OF IT ×${nextTimes(run)}` : 'LET GO FOR' : 'YOINK!', PRICE_X, 146, view.golden ? 42 : 36, view.golden ? '#ffe36a' : '#ffffff', { align: 0.5, weight: 0.21 });
    gold(pen, text, PRICE_X + Math.sin(view.time * 67) * fear, view.jackpot < 1.1 ? 246 : 240, high); pen.restore();
  }
  for (const sum of view.sums) { // on its way to the score
    const t = Math.min(1, Math.max(0, (sum.age - 0.2) / 0.42)); const ease = t * t * (3 - 2 * t);
    const text = `+${commas(sum.paid)}`; const high = fitGold(text, 132) * (1 + 0.16 * Math.max(0, 1 - sum.age / 0.12)) * (1 - 0.62 * ease);
    const from = 226; gold(pen, text, PRICE_X + (190 - PRICE_X) * ease, from + (78 - from) * ease - Math.sin(Math.PI * ease) * 60, high, { hop: (index) => Math.max(0, Math.sin(sum.age * 26 - index * 0.7)) * 10 * (1 - t) });
  }
}

/** While the bite holds everything still, the light goes out around the one who did it. */
function drawCulprit(pen, view) {
  if (!view.culprit) return;
  const age = view.time - view.culprit.at; if (age > 0.75) { view.culprit = null; return; }
  const { danger } = view.culprit; const all = danger === 'chef' || danger === 'mama'; const x = all ? BELTS_X : view.culprit.x; const y = danger === 'octopus' ? ARM_Y + 60 : ARM_Y; const wide = all ? 330 : 116;
  const dark = 0.72 * Math.min(1, age / 0.05) * Math.min(1, (0.75 - age) / 0.28); const close = 1 + 1.2 * Math.max(0, 1 - age / 0.14);
  const paint = pen.createRadialGradient(x, y, wide * 0.96 * close, x, y, wide * 1.5 * close); paint.addColorStop(0, 'rgba(8,2,30,0)'); paint.addColorStop(1, `rgba(8,2,30,${dark})`);
  pen.save(); pen.fillStyle = paint; pen.fillRect(-60, 100, 1400, 760);
  pen.globalAlpha = Math.min(1, dark * 1.4); pen.translate(x, y); pen.rotate(age * 2.4); pen.lineCap = 'round';
  for (const [color, width] of [[INK, 20], ['#ffffff', 10]]) { pen.strokeStyle = color; pen.lineWidth = width; pen.setLineDash([wide * 0.62, wide * 0.42 + 0.0001]); pen.beginPath(); pen.arc(0, 0, wide * close, 0, Math.PI * 2); pen.stroke(); }
  pen.restore();
}

/** Slides in along the front of the counter, where it hides nothing that can bite. */
function drawBanner(pen, view) {
  if (view.alarm > 0.02 && view.strikes) { drawStrikes(pen, view); return; }
  if (!view.banner) return;
  const { big, small, age, gold: rich, middle, toy } = view.banner; const inn = Math.min(1, age / 0.16); const out = Math.max(0, (age - 1.45) / 0.25);
  if (middle) { shout(pen, big, BELTS_X, 400, 170, { face: '#ffe36a', side: '#b85a00', turn: -0.04, grow: 0.5 + 0.5 * inn }); if (small) shout(pen, small, BELTS_X, 520, 44, { face: '#ffffff', side: '#3a22d8', turn: -0.04, grow: inn }); return; }
  pen.save(); pen.translate(-(1 - inn) * 820 - out * out * 820, 0);
  drawStrip(pen, rich ? '#7a2c00' : toy ? '#045a86' : '#1a0f66', rich ? '#ffd84a' : toy ? '#8ff6ff' : '#7f8cff');
  const [tall, low] = [42, 34]; const wide = measure(big, tall, 0.27); const room = BELT_RIGHT - 82 - wide; const size = Math.min(low, (low * room) / measure(small, low, 0.23));
  shout(pen, big, 30 + wide / 2, 768, tall, { face: '#ffffff', side: rich ? '#b85a00' : '#3a22d8', turn: -0.006 });
  shout(pen, small, 62 + wide + measure(small, size, 0.23) / 2, 766, size, { face: '#ffe36a', side: rich ? '#b85a00' : '#3a1a90', turn: -0.006, weight: 0.23 });
  pen.restore();
}

function drawStrip(pen, fill, edge) {
  pen.beginPath(); pen.moveTo(-10, 736); pen.lineTo(BELT_RIGHT + 16, 730); pen.lineTo(BELT_RIGHT - 6, 802); pen.lineTo(-10, 802); pen.closePath();
  pen.fillStyle = fill; pen.fill(); pen.strokeStyle = edge; pen.lineWidth = 6; pen.stroke();
}

/** Who is about to strike whom, and in how many seconds. What it costs is up there beside the last heart. */
function drawStrikes(pen, view) {
  const [who, left] = view.strikes; const count = Math.max(0, left).toFixed(1); const beat = 1 + 0.14 * (1 - (left * 5) % 1); const gap = 26; const hot = { face: '#ffffff', side: '#4a0014' };
  const words = [[who, 48, hot], ['YOU', 52, { face: '#9ff6ff', side: '#0b6fd0' }], ['IN', 48, hot], [count, 62, { face: '#ffe36a', side: '#b85a00', grow: beat }], ['SEC', 40, hot]];
  const wides = words.map(([text, high]) => measure(text, high, 0.27)); const long = wides.reduce((sum, wide) => sum + wide + gap, 0); const size = Math.min(1.24, 880 / long); let at = 28;
  pen.save(); pen.translate(-(1 - view.alarm) * 980, 0); const end = 28 + long * size;
  pen.beginPath(); pen.moveTo(-10, 732); pen.lineTo(end + 20, 726); pen.lineTo(end - 6, 802); pen.lineTo(-10, 802); pen.closePath(); pen.fillStyle = '#8c0524'; pen.fill(); pen.strokeStyle = '#ff6a50'; pen.lineWidth = 6; pen.stroke();
  for (const [index, [text, high, look]] of words.entries()) { const wide = wides[index] * size; shout(pen, text, at + wide / 2, 760, high * size, { ...look, turn: -0.006 }); at += wide + gap * size; }
  pen.restore();
}

/** A brass plate on the front of the counter. */
function drawPlate(pen, view) {
  const [plate] = view.plates; if (!plate || view.banner || view.alarm > 0.02 || !plate.age) return;
  const { text, age } = plate; const up = Math.min(1, age / 0.14) - Math.max(0, (age - 1.62) / 0.18); const high = 34; const wide = measure(text, high, 0.25) + 150; const y = 773 + (1 - up) * 60;
  pen.save(); pen.translate(BELTS_X, y); const grow = 1 + 0.16 * Math.max(0, 1 - Math.abs(age - 0.16) / 0.12); pen.scale(grow, grow);
  pen.fillStyle = INK; pen.beginPath(); pen.roundRect(-wide / 2 - 6, -31, wide + 12, 62, 31); pen.fill(); pen.fillStyle = gradient(pen, 0, -25, 0, 25, '#ffe88a', '#ffb52e', '#d97a10'); pen.beginPath(); pen.roundRect(-wide / 2, -25, wide, 50, 25); pen.fill();
  pen.fillStyle = '#ffffff'; for (const side of [-1, 1]) { pen.beginPath(); for (let point = 0; point < 10; point += 1) { const r = point % 2 ? 7 : 16; const turn = age * 3 * side + (point * Math.PI) / 5; pen.lineTo(side * (wide / 2 - 34) + Math.sin(turn) * r, Math.cos(turn) * r); } pen.fill(); }
  say(pen, text, 0, -high / 2, high, '#3a1238', { align: 0.5, weight: 0.25, thicker: 0 });
  pen.restore();
}

/** Where the lift is, or a floor between two others while it goes up. In the vault the lights go on from the middle. */
function drawPlace(pen, run, view) {
  const scene = { belts: run.belts, time: view.time, since: view.since, rich: view.rich, mama: run.mama }; if (run.mama && faceOf(run.mama) > 0) { scene.dim = view.place.dark * (1 - 0.86 * faceOf(run.mama)); scene.thin = 1 - 0.93 * faceOf(run.mama); } const { lift, lights, before } = view;
  if (lights >= 1) { drawTower(pen, view.place, scene, { before, lift: lift * lift * (3 - 2 * lift), level: run.level }); return; }
  drawTower(pen, PLACES.vault, scene);
  const far = 60 + 1100 * lights * lights; pen.save(); pen.beginPath(); pen.arc(BELTS_X, ARM_Y, far, 0, Math.PI * 2); pen.save(); pen.clip(); drawTower(pen, LIT_VAULT, scene); pen.restore();
  pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = 1 - lights; pen.strokeStyle = '#ffd84a'; pen.lineWidth = 34; pen.stroke(); pen.restore();
}

/** Pink light on the wall behind the cat, on every floor: a dark cat needs something to be dark against. */
export function lightTheWall(pen, x, y, reach, strength) {
  const pink = pen.createRadialGradient(x, y, reach * 0.14, x, y, reach);
  for (const [at, color] of [[0, 'rgba(255,60,200,1)'], [0.56, 'rgba(226,30,205,0.84)'], [0.82, 'rgba(130,24,190,0.36)'], [1, 'rgba(80,14,170,0)']]) pink.addColorStop(at, color);
  pen.save(); pen.globalAlpha *= strength; pen.globalCompositeOperation = 'screen'; pen.fillStyle = pink; pen.fillRect(BELT_RIGHT, 0, WIDE - BELT_RIGHT, COUNTER_Y); pen.restore();
}

/** `hint` is 'hold', 'let go', 'wait' or nothing. */
export function drawPlay(pen, run, view, { hud = 1, hint = '', cat = true } = {}) {
  const { feel } = view; const [dx, dy] = shaken(feel);
  pen.save(); pen.translate(dx, dy);
  drawPlace(pen, run, view);
  drawPrices(pen, view.place, { seen: run.mama ? 1 - faceOf(run.mama) : 1, pay: payRate(run), fresh: view.fresh, lit: armIsOut(run.arm) ? run.belts.filter((_, belt) => armCrosses(run.arm, beltX(belt))).length : 0 });
  if (isLastRush(run) && !run.over) drawCountdown(pen, secondsLeft(run));
  drawToyClock(pen, run.toys, COUNTER_Y, view.time);
  if (run.sword) drawSwordLane(pen, run.sword, view.time);
  if (run.mama) drawMamaEyes(pen, run.mama, view.time, run.arm.paw);
  const face = run.mama ? faceOf(run.mama) : 0; // while she wakes nothing else matters, and nothing else is seen
  pen.save(); pen.globalAlpha = 1 - 0.96 * face; drawTrails(pen, run); if (run.row) drawGoldRow(pen, run, view); drawRiders(pen, run, view); pen.restore();
  if (run.mama) drawMamaLook(pen, run.mama, view.time, run.arm.paw);
  const iced = run.toys.on === 'ice' ? (run.toys.left < 1 ? 2 : 1) : 0;
  const near = (rider) => !iced && rider.kind === 'snapper' && Math.abs(rider.y - ARM_Y) < 150 * BIG && armCrosses(run.arm, beltX(rider.belt)) || rider.bit;
  for (const rider of run.riders) if (rider.kind === 'snapper' && !near(rider)) { pen.save(); if (rider.done || face && bitesIn(run, rider) > wakesIn(run) + 0.1) pen.globalAlpha = 1 - 0.96 * face; for (const layer of ['fish', 'teeth']) drawSnapper(pen, rider, run.belts[rider.belt].way, run.moved, view.time, layer, iced); pen.restore(); }
  drawFrost(pen, view.cold, view.time, COUNTER_Y);
  if (run.octopus) drawOctopus(pen, run.octopus, view.time);
  if (run.light) drawSearchlight(pen, run.light, view.time);
  if (run.chef) drawChefHimself(pen, run.chef, view.time);
  for (const rider of run.riders) if (near(rider)) drawSnapper(pen, rider, run.belts[rider.belt].way, run.moved, view.time, 'fish');
  if (run.mama) drawMamaAwake(pen, run.mama, view.time);
  const behind = view.ring?.by === 'mama'; if (behind) drawRing(pen, run, view);
  const squash = view.squash.at;
  if (face) { pen.fillStyle = `rgba(6,2,30,${0.86 * face})`; pen.fillRect(840, 80, 480, 720); } // she stirs, and the lights go out in the whole bar
  if (cat) { lightTheWall(pen, CAT_AT[0], CAT_AT[1], 370, 0.8 * (1 - 0.8 * face)); if (face) shine(pen, CAT_AT[0] + 6, CAT_AT[1] - 26, 300, 'rgba(236,40,200,1)', 0.85 * face); } // and only the cat keeps its light
  if (cat) drawCat(pen, CAT_AT[0] - 14 * view.fat, CAT_AT[1] + 26 * view.alarm * (1 - face) - 34 * face, CAT_SIZE * (1 + 0.08 * view.fat) * (1 + 0.5 * face * (1 - face)), faceNow(view, run), view.time, { tilt: -0.05 + view.tilt.at * 0.05, tall: squash, wide: 2 - squash, fat: view.fat, hat: RANKS[view.rank][2], ...hatInTheAir(view) });
  const hot = heatOnArm(run, view.golden);
  if (face) shadeUnderArm(pen, view.line, face * 3);
  drawArm(pen, view.line, 1.2, hot, 1 + 2.4 * face); if (face) shine(pen, run.arm.paw - 30, armHeightAt(view.line, run.arm.paw), 190, 'rgba(46,230,255,0.85)', face);
  drawHaul(pen, run, view);
  heatGlow(pen, hot, view);
  drawFire(pen, view.line, Math.min(4, view.fire) * (1 + 0.5 * view.flare) * (run.mama ? 1 - 0.55 * faceOf(run.mama) : 1), view.time, view.drift);
  drawPaw(pen, view.line, { size: 1.1, grab: run.arm.phase === 'yoink' ? 1 : 0, lit: face });
  if (view.film > 0.02) { pen.save(); pen.globalAlpha = view.film; drawBubbles(pen, view.line, view.time); pen.restore(); }
  if (view.thrust > 0.02) drawRocket(pen, view.line, run.arm.phase, view.time, view.thrust);
  if (view.pull > 0.02) drawMagnet(pen, view.line, run.arm.paw, view.time, view.pull);
  drawBlaze(pen, MOUTH_AT, view.blaze);
  if (run.octopus) drawTurns(pen, run.octopus, armHeightAt(view.line, run.octopus.x), view.time);
  if (!(run.mama?.stares > 0)) for (const rider of run.riders) if (near(rider)) drawSnapper(pen, rider, run.belts[rider.belt].way, run.moved, view.time, 'teeth');
  if (run.mama) drawMamaTeeth(pen, run.mama, view.time);
  if (run.sword) drawSwordfish(pen, run.sword, view.time);
  if (!mustHide(run)) drawLesson(pen, hot, view);
  if (!behind) drawRing(pen, run, view);
  if (face) drawYou(pen, run, view, face, 'paw');
  if (run.chef) drawChef(pen, run.chef, view.time);
  if (mustHide(run)) shoutHide(pen, run, view);
  drawCounter(pen, view.place);
  drawPlate(pen, view); if (face) drawYou(pen, run, view, face, 'cat');
  put(pen, 'cat-grip', GRIP_AT[0], GRIP_AT[1], 0, GRIP_SIZE);
  drawBits(pen, feel);
  drawCulprit(pen, view);
  if (view.culprit?.danger === 'snapper') for (const rider of run.riders) if (rider.bit) drawSnapper(pen, rider, 1, run.moved, view.time, 'teeth');
  drawStake(pen, run, view);
  drawBanner(pen, view);
  drawWords(pen, feel);
  pen.restore();
  drawFlash(pen, feel);
  if (hud) { pen.save(); pen.translate(0, -150 * (1 - hud) ** 2); drawHud(pen, run, view.shown, { hop: view.hop, time: view.time, lost: view.lost, healed: view.healed, lives: run.lives - view.onItsWay, record: view.record }); pen.restore(); }
  if (hint) drawHint(pen, hint, view.time);
}

function drawHint(pen, hint, time) {
  if (hint === 'hold') {
    const down = Math.sin(time * 5) > -0.3 ? 5 : 0;
    put(pen, 'key', PRICE_X, 226 + down, 0, 1); say(pen, 'SPACE', PRICE_X, 208 + down, 36, '#3a1238', { align: 0.5, thicker: 0, weight: 0.24 }); say(pen, 'HOLD', PRICE_X, 134, 46, '#ffffff', { align: 0.5, weight: 0.22 });
  } else if (hint === 'wait') shout(pen, 'WAIT FOR GOLD', PRICE_X - 12, 750, 38, { face: '#ffffff', side: '#3a22d8', grow: 1 + 0.03 * Math.sin(time * 12), turn: -0.03 });
  else shout(pen, 'LET GO!', PRICE_X - 4, 744, 66, { face: '#ffe36a', side: '#b85a00', grow: 1 + 0.08 * Math.sin(time * 14), turn: -0.03 });
}
