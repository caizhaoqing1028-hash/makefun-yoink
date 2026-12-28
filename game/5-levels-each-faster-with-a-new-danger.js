// Every 12 seconds the lift goes up a level: the belts run faster and something new wants to bite.
import { ARM_Y, BELTS, LOW_EDGE, TOP_EDGE } from './sushi-bar.js';
import { GOLD_WORTH, beltWorth } from './longer-arm-bigger-haul-bigger-risk.js';
import { LIFE_FROM, lifeIsDue, lifeSetsOut, lifeWaits } from './lose-a-life-steal-it-back.js';
import { TOY_FROM_BELT, changedOnArrival, isToy, toyDue, toySetsOut } from './6-toys-ice-bubble-magnet-wasabi-rocket-lucky-cat.js';

export const LEVEL_SECONDS = 12;
export const LEVELS = [
  { adds: 'SNAPPERS BITE', belt: 160, wave: 1.9, fish: [1, 1], sword: 0, octopus: 0, chef: 0, up: [], sushi: [165, 330], gold: 0.25 },
  { adds: 'SWORDFISH CHARGE', belt: 190, wave: 1.85, fish: [1, 1, 2], sword: 3.8, octopus: 0, chef: 0, up: [], sushi: [165, 330], gold: 0.4 },
  { adds: 'THE OCTOPUS TIES', belt: 216, wave: 1.85, fish: [1, 2], sword: 4.2, octopus: 1.6, chef: 0, up: [], sushi: [160, 320], gold: 0.45 },
  { adds: 'BELTS TURN', belt: 240, wave: 1.8, fish: [1, 2, 2], sword: 3.6, octopus: 2.2, chef: 0, up: [1, 3], sushi: [156, 310], gold: 0.5 },
  { adds: 'THE CHEF CHOPS', belt: 264, wave: 1.75, fish: [1, 2, 2], sword: 5.0, octopus: 0, chef: 3.6, up: [1, 3], sushi: [152, 270], gold: 0.6 },
];
export const levelAt = (clock) => Math.min(LEVELS.length - 1, Math.floor(clock / LEVEL_SECONDS));

/** Two things on one belt never ride closer than this. */
export const ROOM = 152;
/** Teeth keep this much more away from a toy: it is a present. */
const TOY_LEAD = 80;
/** A belt that is about to turn round shows it this long before. */
export const TURN_WARNS = 1.2;

export function newBelts() {
  return Array.from({ length: BELTS }, (_, index) => ({ way: 1, turning: 0, moved: 0, room: 60 + index * 40, want: 60 + index * 55, queue: [] }));
}

const entry = (way) => (way > 0 ? TOP_EDGE : LOW_EDGE);

export function put(run, belt, kind) {
  const line = run.belts[belt];
  const worth = kind === 'gold' ? GOLD_WORTH : kind === 'sushi' ? beltWorth(belt) : 0;
  const rider = { kind, belt, y: entry(line.way), worth, look: Math.floor(run.random.next() * 3), done: false, id: (run.made += 1) };
  changedOnArrival(run, rider); run.riders.push(rider); line.room = isToy(kind) ? -TOY_LEAD : 0; if (isToy(kind)) run.events.push({ type: 'toy-comes', kind, belt });
  return rider;
}

/** The bar has been open for a while: there is something to grab from the very first second. */
export function layTheTable(run) {
  for (let belt = 0; belt < BELTS; belt += 1) {
    const line = run.belts[belt]; let y = LOW_EDGE - run.random.between(20, 200);
    while (y > TOP_EDGE + 40) { put(run, belt, 'sushi'); run.riders[run.riders.length - 1].y = y; line.room = y - TOP_EDGE; y -= run.random.between(...LEVELS[0].sushi); }
    line.want = run.random.between(...LEVELS[0].sushi);
  }
}

/** Nobody else gets on this belt for now. A life that was next in line will be back. */
export function sendAway(run, line) { if (line.queue.includes('life')) lifeWaits(run); line.queue.length = 0; }

/** A belt turns round and what lay behind the arm comes back at it. Teeth that are near the arm at that moment have had their go. */
function turnBelt(run, belt) {
  const line = run.belts[belt];
  line.way = -line.way; line.turning = 0;
  sendAway(run, line);
  let nearest = Math.abs(LOW_EDGE - TOP_EDGE);
  for (const rider of run.riders) {
    if (rider.belt !== belt) continue;
    nearest = Math.min(nearest, Math.abs(rider.y - entry(line.way)));
    if ((ARM_Y - rider.y) * line.way > TURN_WARNS * LEVELS[run.level].belt) rider.done = false;
    else if (!rider.done) { rider.done = true; rider.doneAt = run.moved; }
  }
  line.room = nearest;
  run.events.push({ type: 'turn', belt });
}

/** The far belts are asked first at the start; later any belt will do. */
function chooseBelts(run, count) {
  const early = run.clock < 7;
  const free = run.belts.map((_, belt) => belt).filter((belt) => (!early || belt > 0) && belt !== run.lastWave && !run.belts[belt].queue.length);
  const chosen = []; const take = (from) => { const belt = from[Math.floor(run.random.next() * from.length)]; chosen.push(belt); free.splice(free.indexOf(belt), 1); };
  const from = lifeIsDue(run) ? LIFE_FROM : toyDue(run) ? TOY_FROM_BELT : BELTS; const far = free.filter((belt) => belt >= from); if (far.length) take(far); // there is something to chase
  while (chosen.length < count && free.length) take(free);
  return chosen;
}

/** A wave may be called early, but never on the heels of the one before. */
export const breathed = (run) => run.clock - run.waved > 1;

export function runBelts(run, dt) {
  const level = LEVELS[run.level]; const next = LEVELS[levelAt(run.clock + TURN_WARNS)];
  for (let belt = 0; belt < BELTS; belt += 1) {
    const line = run.belts[belt];
    const way = level.up.includes(belt) ? -1 : 1;
    if (line.way !== way) turnBelt(run, belt);
    else if (next.up.includes(belt) !== level.up.includes(belt)) { if (!line.turning) run.events.push({ type: 'turn-soon', belt }); line.turning = Math.min(1, line.turning + dt / TURN_WARNS); }
    line.moved += level.belt * line.way * dt;
    line.room += level.belt * dt;
  }
  for (let index = run.riders.length - 1; index >= 0; index -= 1) {
    const rider = run.riders[index];
    rider.y += level.belt * run.belts[rider.belt].way * dt;
    if (rider.y < TOP_EDGE - 90 || rider.y > LOW_EDGE + 90) run.riders.splice(index, 1);
  }
  if (run.hush) return;
  // teeth come in waves, and between the waves there is time to be greedy
  if (run.nextWave > 0.2 && breathed(run) && toyDue(run) && !lifeIsDue(run) && run.belts.some((line, belt) => belt >= TOY_FROM_BELT && belt !== run.lastWave && !line.queue.length)) run.nextWave = 0.2; // a toy does not wait long for its teeth
  run.nextWave -= dt;
  if (run.nextWave <= 0 && !run.calm) {
    run.nextWave = level.wave * run.random.between(0.82, 1.16); run.waved = run.clock;
    const chosen = chooseBelts(run, run.random.pick(level.fish));
    for (const belt of chosen) {
      // gold rides just in front of a snapper: worth it, if you dare
      const gold = belt >= 2 && run.random.chance(level.gold); const toy = toySetsOut(run, belt);
      if (!run.lastCall) if (lifeSetsOut(run, belt)) run.belts[belt].queue.push('life'); else if (toy || gold) run.belts[belt].queue.push(toy || 'gold');
      run.belts[belt].queue.push('snapper');
      run.lastWave = belt;
    }
  }
  for (let belt = 0; belt < BELTS; belt += 1) {
    const line = run.belts[belt]; if (run.calm) sendAway(run, line);
    if (line.queue.length) {
      if (line.room >= ROOM) { put(run, belt, line.queue.shift()); line.want = run.random.between(...level.sushi); }
    } else if (line.room >= line.want) {
      put(run, belt, 'sushi');
      line.want = run.random.between(...level.sushi);
    }
  }
}
