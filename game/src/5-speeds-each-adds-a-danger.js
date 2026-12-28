// Every 12 seconds the bar runs faster and something new joins in.
import { ARM_Y, BELTS, LOW_EDGE, TOP_EDGE } from './sushi-bar.js';
import { GOLD_WORTH, beltWorth } from './longer-arm-bigger-haul-bigger-risk.js';

export const SPEED_SECONDS = 12;
export const SPEEDS = [
  { adds: 'SNAPPERS BITE', belt: 150, wave: 2.7, fish: [1, 1], sword: 0, octopus: 0, chef: 0, up: [], sushi: [150, 330], gold: 0.25 },
  { adds: 'SWORDFISH CHARGE', belt: 176, wave: 2.6, fish: [1, 1, 2], sword: 4.4, octopus: 0, chef: 0, up: [], sushi: [150, 330], gold: 0.4 },
  { adds: 'THE OCTOPUS TIES', belt: 200, wave: 2.6, fish: [1, 2], sword: 4.8, octopus: 1.6, chef: 0, up: [], sushi: [145, 320], gold: 0.45 },
  { adds: 'BELTS TURN', belt: 220, wave: 2.4, fish: [1, 2, 2], sword: 4.0, octopus: 2.2, chef: 0, up: [1, 3], sushi: [140, 310], gold: 0.5 },
  { adds: 'THE CHEF CHOPS', belt: 240, wave: 2.4, fish: [1, 2, 2], sword: 5.0, octopus: 0, chef: 3.6, up: [1, 3], sushi: [130, 260], gold: 0.6 },
];
export const speedAt = (clock) => Math.min(SPEEDS.length - 1, Math.floor(clock / SPEED_SECONDS));

/** Two things on one belt never ride closer than this. */
const ROOM = 122;

export function newBelts() {
  return Array.from({ length: BELTS }, (_, index) => ({ way: 1, moved: 0, room: 60 + index * 40, want: 60 + index * 55, queue: [] }));
}

const entry = (way) => (way > 0 ? TOP_EDGE : LOW_EDGE);

function put(run, belt, kind) {
  const line = run.belts[belt];
  const worth = kind === 'gold' ? GOLD_WORTH : kind === 'sushi' ? beltWorth(belt) : 0;
  run.riders.push({ kind, belt, y: entry(line.way), worth, look: Math.floor(run.random.next() * 3), done: false, id: (run.made += 1) });
  line.room = 0;
}

/** The bar has been open for a while: there is something to grab from the very first second. */
export function layTheTable(run) {
  for (let belt = 0; belt < BELTS; belt += 1) {
    const line = run.belts[belt]; let y = LOW_EDGE - run.random.between(20, 200);
    while (y > TOP_EDGE + 40) { put(run, belt, 'sushi'); run.riders[run.riders.length - 1].y = y; line.room = y - TOP_EDGE; y -= run.random.between(...SPEEDS[0].sushi); }
    line.want = run.random.between(...SPEEDS[0].sushi);
  }
}

/** A belt turns round: what lay behind the arm comes back at it. */
function turnBelt(run, belt) {
  const line = run.belts[belt];
  line.way = -line.way;
  line.queue.length = 0;
  let nearest = Math.abs(LOW_EDGE - TOP_EDGE);
  for (const rider of run.riders) {
    if (rider.belt !== belt) continue;
    nearest = Math.min(nearest, Math.abs(rider.y - entry(line.way)));
    if ((ARM_Y - rider.y) * line.way > 0) rider.done = false;
  }
  line.room = nearest;
  run.events.push({ type: 'turn', belt });
}

/** The far belts are asked first at the start; later any belt will do. */
function chooseBelts(run, count) {
  const early = run.clock < 7;
  const free = [0, 1, 2, 3, 4].filter((belt) => (!early || belt > 1) && belt !== run.lastWave && !run.belts[belt].queue.length);
  const chosen = [];
  while (chosen.length < count && free.length) chosen.push(free.splice(Math.floor(run.random.next() * free.length), 1)[0]);
  return chosen;
}

export function runBelts(run, dt) {
  const speed = SPEEDS[run.speed];
  for (let belt = 0; belt < BELTS; belt += 1) {
    const line = run.belts[belt];
    const way = speed.up.includes(belt) ? -1 : 1;
    if (line.way !== way) turnBelt(run, belt);
    line.moved += speed.belt * line.way * dt;
    line.room += speed.belt * dt;
  }
  for (let index = run.riders.length - 1; index >= 0; index -= 1) {
    const rider = run.riders[index];
    rider.y += speed.belt * run.belts[rider.belt].way * dt;
    if (rider.y < TOP_EDGE - 90 || rider.y > LOW_EDGE + 90) run.riders.splice(index, 1);
  }
  // teeth come in waves, and between the waves there is time to be greedy
  run.nextWave -= dt;
  if (run.nextWave <= 0) {
    run.nextWave = speed.wave * run.random.between(0.82, 1.16);
    const chosen = chooseBelts(run, run.random.pick(speed.fish));
    for (const belt of chosen) {
      // gold rides just in front of a snapper: worth it, if you dare
      if (belt >= 2 && run.random.chance(speed.gold)) run.belts[belt].queue.push('gold');
      run.belts[belt].queue.push('snapper');
      run.lastWave = belt;
    }
  }
  for (let belt = 0; belt < BELTS; belt += 1) {
    const line = run.belts[belt];
    if (line.queue.length) {
      if (line.room >= ROOM) { put(run, belt, line.queue.shift()); line.want = run.random.between(...speed.sushi); }
    } else if (line.room >= line.want) {
      put(run, belt, 'sushi');
      line.want = run.random.between(...speed.sushi);
    }
  }
}
