// Every floor above the bar has a toy to steal, another one every night. It rides by in a cyan bubble with teeth right
// behind it, and goes off as soon as it is home: ICE freezes everything that bites, a BUBBLE round the arm bursts between
// the teeth, the MAGNET pulls in the sushi from far and near, WASABI breath fries the fish that were after the arm, so that
// they are food, a ROCKET makes the paw faster than any teeth, and the LUCKY CAT turns all the sushi to gold.
import { ARM_Y, BELT_WIDE, BELTS, BELT_LEFT, TOP_EDGE, beltX } from './sushi-bar.js';
import { GOLD_WORTH, armIsOut } from './longer-arm-bigger-haul-bigger-risk.js';
import { LEVELS, LEVEL_SECONDS } from './5-levels-each-faster-with-a-new-danger.js';
import { lightLeaves } from './danger-6-searchlight-hunts-the-arm.js';
import { mamaSleeps } from './danger-7-mama-wakes-from-the-noise.js';
import { bitesIn } from './danger-1-snapper-bites.js';
import { goldLandsIn } from './a-row-of-gold-teeth-right-behind.js';
import { put, shine } from './neon-ink.js';

export const TOYS = {
  ice: { seconds: 4.5, shout: 'FROZEN!', tells: 'NOTHING CAN BITE' },
  bubble: { seconds: 0, shout: 'BUBBLE!', tells: 'LET THEM BITE' }, // until something does
  magnet: { seconds: 6, shout: 'MAGNET!', tells: 'SUSHI FLIES TO YOU' },
  wasabi: { seconds: 5, shout: 'WASABI!', tells: 'THE TEETH ARE FRIED' },
  rocket: { seconds: 6, shout: 'ROCKET!', tells: 'FASTER THAN TEETH' },
  lucky: { seconds: 5, shout: 'LUCKY CAT!', tells: 'ALL SUSHI IS GOLD' },
};
export const isToy = (kind) => kind in TOYS;

/** Four of the six for the four floors above the bar. Somebody new to it gets the first four, in this order. */
export function newToys(random, first) {
  const box = Object.keys(TOYS); const floors = [];
  while (floors.length < LEVELS.length - 1) floors.push(...box.splice(first ? 0 : Math.floor(random.next() * box.length), 1));
  return { floors, on: '', left: 0, bubble: false, home: [] };
}

/** It never rides on the belt beside the cat, and not before the level has shown its new danger. */
export const TOY_FROM_BELT = 1; const TOY_AFTER = 1.1;
/** What a fried snapper is worth. */
export const FRIED_WORTH = 500;
/** After the ice has melted nothing bites for this long. */
const THAW_SECONDS = 0.9;
/** A row of gold is never free: the ice has melted and the fire is out this long before it lands. */
const BEFORE_THE_GOLD = 0.5;

/** While this is so, nothing on the belts can hurt the arm, and every haul counts as a close call would. */
export const isSafe = (run) => run.toys.on === 'ice' || run.toys.on === 'wasabi';

/** The toy of this level, if it is time for it to set out: one at a time, until one of them has come home. */
export function toyDue(run) {
  const kind = run.toys.floors[run.level - 1];
  const since = run.clock - run.level * LEVEL_SECONDS; const ride = (ARM_Y - TOP_EDGE) / LEVELS[run.level].belt; // it must be there before the level is over
  if (!kind || run.lastCall || run.calm || run.toys.home.includes(kind) || since < TOY_AFTER || since > LEVEL_SECONDS - ride - 1) return '';
  const coming = run.riders.some((rider) => isToy(rider.kind) && (rider.y - ARM_Y) * run.belts[rider.belt].way < 60) || run.arm.load.some((piece) => piece.kind === kind) || run.belts.some((line) => line.queue.includes(kind));
  return coming ? '' : kind;
}
/** A snapper sets out on this belt: shall it chase a toy? */
export const toySetsOut = (run, belt) => (belt >= TOY_FROM_BELT ? toyDue(run) : '');

const fry = (rider) => Object.assign(rider, { kind: 'fried', worth: FRIED_WORTH, done: false });
const gild = (rider) => Object.assign(rider, { kind: 'gilded', worth: GOLD_WORTH });
/** A snapper that gets on a belt while the wasabi burns is fried before it has opened its mouth, though not those that guard a row of gold; and while the lucky cat waves every piece of sushi is a piece of gold. */
export function changedOnArrival(run, rider) {
  if (rider.kind === 'snapper' && run.toys.on === 'wasabi' && !run.row) fry(rider);
  if (rider.kind === 'sushi' && run.toys.on === 'lucky') gild(rider);
}
/** The rocket makes the arm this much faster, out and home. */
export const ROCKET_SPEED = 1.6;

/** Everything that does not ride on a belt has to go. */
function clearTheBar(run) {
  run.sword = run.chef = null; if (run.octopus) run.octopus.leaving = true; lightLeaves(run); mamaSleeps(run);
}
function thaw(run) {
  for (const rider of run.riders) if (rider.kind === 'snapper' && !rider.done && bitesIn(run, rider) < THAW_SECONDS) { rider.done = true; rider.doneAt = run.moved; }
  run.nextSword = Math.max(run.nextSword, 0.6); run.nextChef = Math.max(run.nextChef, 0.6); run.nextOctopus = Math.max(run.nextOctopus, 0.6); run.nextLight = Math.max(run.nextLight, 0.6);
}

/** What came home with the haul and is not to be eaten goes off. Returns how many pieces that were. */
export function toysHome(run) {
  const found = run.arm.load.filter((piece) => isToy(piece.kind));
  for (const { kind } of found) {
    const { toys } = run; toys.home.push(kind); run.events.push({ type: 'toy', kind });
    if (kind === 'bubble') { toys.bubble = true; continue; }
    if (toys.on === 'ice') thaw(run);
    toys.on = kind; toys.left = TOYS[kind].seconds;
    if (isSafe(run)) clearTheBar(run);
    if (kind === 'wasabi') for (const rider of run.riders) if (rider.kind === 'snapper') fry(rider).changedAt = run.moved;
    if (kind === 'lucky') for (const rider of run.riders) if (rider.kind === 'sushi') gild(rider).changedAt = run.moved;
  }
  return found.length;
}

export function stepToys(run, dt) {
  const { toys } = run; run.arm.swift = toys.on === 'rocket' ? ROCKET_SPEED : 1; if (!toys.on) return;
  const before = toys.left; toys.left -= dt;
  if (run.row?.laid && isSafe(run)) toys.left = Math.min(toys.left, goldLandsIn(run) - BEFORE_THE_GOLD);
  if (before > 1 && toys.left <= 1) run.events.push({ type: 'toy-fades', kind: toys.on });
  if (toys.left > 0) return;
  const kind = toys.on; if (kind === 'ice') thaw(run);
  toys.on = ''; toys.left = 0; run.events.push({ type: 'toy-over', kind });
}

const PULL_REACH = 250; const PULL_SPEED = 1350;
/** The magnet: whatever is edible flies to the arm along its belt, from in front and from behind. */
export function pullSushi(run, dt) {
  if (run.toys.on !== 'magnet' || !armIsOut(run.arm)) return;
  for (const rider of run.riders) {
    if (rider.kind === 'snapper' || run.arm.paw > beltX(rider.belt) + 52) continue;
    const away = ARM_Y - rider.y; if (Math.abs(away) > PULL_REACH) continue;
    rider.y += Math.sign(away) * Math.min(Math.abs(away), PULL_SPEED * dt); rider.pulled = run.moved;
  }
}

// ---- how they look

/** The bubble a toy rides in. */
export function drawCapsule(pen, x, y, time) {
  const r = 76 + 2.5 * Math.sin(time * 6 + x);
  shine(pen, x, y, 150, 'rgba(60,220,255,0.8)', 0.75 + 0.25 * Math.sin(time * 8));
  pen.save(); pen.translate(x, y);
  const film = pen.createRadialGradient(-18, -22, 10, 0, 0, r); for (const [at, color] of [[0, 'rgba(190,250,255,0.10)'], [0.7, 'rgba(90,220,255,0.24)'], [0.94, 'rgba(120,240,255,0.7)'], [1, 'rgba(230,255,255,0.95)']]) film.addColorStop(at, color);
  pen.fillStyle = film; pen.beginPath(); pen.arc(0, 0, r, 0, Math.PI * 2); pen.fill(); pen.lineWidth = 4; pen.strokeStyle = '#d8ffff'; pen.stroke();
  pen.lineCap = 'round'; pen.strokeStyle = 'rgba(255,255,255,0.95)'; pen.lineWidth = 8; pen.beginPath(); pen.arc(0, 0, r - 14, Math.PI * 1.08, Math.PI * 1.36); pen.stroke(); pen.lineWidth = 5; pen.beginPath(); pen.arc(0, 0, r - 13, Math.PI * 0.16, Math.PI * 0.3); pen.stroke();
  pen.restore();
}

/** The bubble round the arm: a string of them, from the elbow to the paw. */
export function drawBubbles(pen, line, time) {
  const every = 22; pen.save();
  for (let index = line.length - 1; index > 20; index -= every) {
    const [x, y] = line[index]; const paw = index === line.length - 1; const r = (paw ? 94 : 54) + 4 * Math.sin(time * 7 + index);
    const film = pen.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.2, x, y, r); film.addColorStop(0, 'rgba(180,245,255,0.03)'); film.addColorStop(0.72, 'rgba(120,225,255,0.14)'); film.addColorStop(0.95, 'rgba(200,190,255,0.5)'); film.addColorStop(1, 'rgba(235,255,255,0.8)');
    pen.fillStyle = film; pen.beginPath(); pen.arc(x, y, r, 0, Math.PI * 2); pen.fill();
    pen.lineCap = 'round'; pen.strokeStyle = 'rgba(255,255,255,0.9)'; pen.lineWidth = paw ? 7 : 4.5; pen.beginPath(); pen.arc(x, y, r * 0.8, Math.PI * 1.1, Math.PI * 1.35); pen.stroke();
  }
  pen.restore();
}

/** The magnet in the paw, and the pull along every belt the arm lies across. */
export function drawMagnet(pen, line, paw, time, strength) {
  pen.save(); pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round'; pen.lineWidth = 6; pen.setLineDash([22, 30]);
  for (let belt = 0; belt < BELTS; belt += 1) {
    const x = beltX(belt); if (paw > x + 52) continue;
    for (const side of [-1, 1]) for (const aside of [-58, 0, 58]) {
      const far = PULL_REACH * (aside ? 0.8 : 1); const paint = pen.createLinearGradient(0, ARM_Y, 0, ARM_Y + side * far); paint.addColorStop(0, `rgba(120,240,255,${0.75 * strength})`); paint.addColorStop(1, 'rgba(120,240,255,0)');
      pen.strokeStyle = paint; pen.lineDashOffset = -time * 420; pen.beginPath(); pen.moveTo(x + aside * 1.25, ARM_Y + side * far); pen.quadraticCurveTo(x + aside * 1.2, ARM_Y + side * 90, x + aside * 0.7, ARM_Y + side * 34); pen.stroke();
    }
  }
  pen.restore();
  const [x, y] = line[line.length - 1]; const shake = Math.sin(time * 60) * 2 * strength;
  shine(pen, x - 66, y, 130, 'rgba(60,210,255,0.8)', strength); put(pen, 'toy-magnet', x - 62 + shake, y, -Math.PI / 2, 0.92 * strength);
}

/** A rocket on each side of the wrist. They push to the left while the arm shoots out, and to the right while it shoots home. */
export function drawRocket(pen, line, phase, time, strength) {
  const [x, y] = line[line.length - 1]; const way = phase === 'reach' ? 1 : phase === 'yoink' ? -1 : 0;
  for (const side of [-1, 1]) {
    const shake = Math.sin(time * 70 + side) * 2.5; const middle = y - 4 + side * 78; const at = x + 74;
    if (way) {
      pen.save(); pen.translate(at + way * 62, middle); pen.globalCompositeOperation = 'lighter'; shine(pen, way * 60, 0, 150, 'rgba(255,150,30,0.6)', strength, 0.6);
      for (const [color, long, half] of [['rgba(255,110,10,0.8)', 210, 40], ['rgba(255,190,50,0.9)', 150, 28], ['rgba(255,250,210,0.95)', 88, 16]]) {
        const far = way * long * strength * (0.74 + 0.26 * Math.sin(time * 47 + side * 2 + long)); const tip = Math.sin(time * 31 + side) * 10;
        pen.fillStyle = color; pen.beginPath(); pen.moveTo(0, -half); pen.quadraticCurveTo(far * 0.5, -half * 1.15, far, tip); pen.quadraticCurveTo(far * 0.5, half * 1.15, 0, half); pen.closePath(); pen.fill();
      }
      pen.restore();
    }
    put(pen, 'toy-rocket', at + shake, middle, way < 0 ? 2.19 : -0.95, 1.02 * strength);
  }
}

/** How much longer it lasts: light in the rails of the belts, sinking to the counter. */
export function drawToyClock(pen, toys, low, time) {
  if (!toys.on) return;
  const share = Math.max(0, toys.left / TOYS[toys.on].seconds); const color = { wasabi: '#b8ff3a', lucky: '#ffd84a', rocket: '#ffb040' }[toys.on] ?? '#a8f6ff'; const top = low - (low - 128) * share;
  pen.save(); pen.lineCap = 'round'; pen.globalAlpha = toys.left < 1 ? 0.55 + 0.45 * Math.sin(time * 38) : 1;
  for (let edge = 0; edge <= BELTS; edge += 1) {
    const x = BELT_LEFT + edge * BELT_WIDE;
    pen.globalCompositeOperation = 'lighter'; pen.strokeStyle = color; pen.lineWidth = 20; pen.globalAlpha *= 0.3; pen.beginPath(); pen.moveTo(x, low); pen.lineTo(x, top); pen.stroke(); pen.globalAlpha /= 0.3;
    pen.globalCompositeOperation = 'source-over'; pen.lineWidth = 7; pen.stroke(); shine(pen, x, top, 34, color);
  }
  pen.restore();
}

/** Cold air over the belts, thickest at the edges. */
export function drawFrost(pen, cold, time, low) {
  if (cold < 0.02) return;
  const wide = BELT_WIDE * BELTS; pen.save(); pen.beginPath(); pen.rect(BELT_LEFT, 122, wide, low - 122); pen.clip(); pen.globalAlpha = cold;
  pen.fillStyle = 'rgba(120,215,255,0.13)'; pen.fillRect(BELT_LEFT, 122, wide, low - 122);
  const middle = BELT_LEFT + wide / 2; const paint = pen.createRadialGradient(middle, ARM_Y, 240, middle, ARM_Y, 560); paint.addColorStop(0, 'rgba(200,245,255,0)'); paint.addColorStop(1, 'rgba(205,246,255,0.62)'); pen.fillStyle = paint; pen.fillRect(BELT_LEFT, 122, wide, low - 122);
  pen.strokeStyle = '#ffffff'; pen.lineCap = 'round'; pen.lineWidth = 3;
  for (let index = 0; index < 16; index += 1) {
    const x = BELT_LEFT + ((index * 0.618 + 0.02 * Math.sin(time + index)) % 1) * wide; const y = 122 + ((index * 0.377 + time * (0.05 + (index % 4) * 0.02)) % 1) * (low - 122); const r = 7 + (index % 3) * 4;
    pen.globalAlpha = cold * 0.8; pen.beginPath(); for (let arm = 0; arm < 3; arm += 1) { const turn = time * 0.6 + index + (arm * Math.PI) / 3; pen.moveTo(x - Math.cos(turn) * r, y - Math.sin(turn) * r); pen.lineTo(x + Math.cos(turn) * r, y + Math.sin(turn) * r); } pen.stroke();
  }
  pen.restore();
}

/** Green fire out of the cat's mouth, over all the belts. `gone` runs from 0 to 1. */
export function drawBlaze(pen, [x, y], gone) {
  if (gone >= 1) return;
  pen.save(); pen.globalCompositeOperation = 'lighter';
  for (let index = 0; index < 46; index += 1) {
    const start = (index / 46) * 0.45; const age = (gone - start) / 0.55; if (age <= 0 || age >= 1) continue;
    const spread = Math.sin(index * 12.9898) * 0.62; const far = age * (900 + 260 * Math.sin(index * 4.1)); const r = 34 + age * 190;
    pen.globalAlpha = 0.62 * Math.sin(Math.PI * Math.min(1, age * 1.15 + 0.06)) ** 0.8; const at = [x - 40 - far * Math.cos(spread * 0.7), y - 60 - far * 0.3 + Math.sin(spread) * far * 0.62];
    const paint = pen.createRadialGradient(at[0], at[1], 0, at[0], at[1], r); paint.addColorStop(0, age < 0.4 ? 'rgba(250,255,200,1)' : 'rgba(214,255,80,0.95)'); paint.addColorStop(0.45, 'rgba(120,240,40,0.7)'); paint.addColorStop(1, 'rgba(10,120,30,0)');
    pen.fillStyle = paint; pen.beginPath(); pen.arc(at[0], at[1], r, 0, Math.PI * 2); pen.fill();
  }
  pen.restore();
}
