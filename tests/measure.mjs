// node tests/measure.mjs [runs]: how different ways of playing do, over many nights at the bar. One worker for each way.
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { careful, holdsForever, masher, play, timid, watchful } from './players.mjs';

const KINDS = {
  'mashes the key': (s) => masher(s), 'never lets go': () => holdsForever(), 'timid, one piece': (s) => timid(s),
  beginner: (s) => watchful({ spare: 0.3, shaky: 0.28, blind: 0.22, seed: s }), careful: (s) => careful(s), average: (s) => watchful({ spare: 0.26, shaky: 0.2, blind: 0.08, seed: s }),
  good: (s) => watchful({ spare: 0.18, shaky: 0.1, blind: 0.02, seed: s }), brave: (s) => watchful({ spare: 0.09, shaky: 0.05, seed: s }),
  'gold after 0.18 s': (s) => watchful({ reacts: 0.18, seed: s }), 'gold after 0.24 s': (s) => watchful({ reacts: 0.24, seed: s }), 'gold after 0.30 s': (s) => watchful({ reacts: 0.3, seed: s }),
  perfect: (s) => watchful({ spare: 0.05, shaky: 0.0, seed: s }), 'good, stops at 3': (s) => watchful({ spare: 0.18, shaky: 0.1, blind: 0.02, enough: 3, seed: s }),
};
const mid = (list) => list.slice().sort((a, b) => a - b)[Math.floor(list.length / 2)];
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / Math.max(1, list.length);

/** One line of the table. */
function measure(name, runs) {
  const all = []; for (let s = 1; s <= runs; s += 1) all.push(play(KINDS[name](s * 7 + 1), s * 13 + 5));
  const of = (run, type) => run.log.filter((event) => event.type === type); const caught = all.filter((run) => run.over === 'caught');
  const by = {}; for (const run of all) for (const { danger } of of(run, 'bite')) by[danger] = (by[danger] ?? 0) + 1 / runs;
  const first = (type) => all.map((run) => of(run, type)[0]?.at).filter(Boolean); const share = (from, to) => mean(all.map((run) => of(run, 'eat').filter(({ at }) => at >= from && at < to).reduce((sum, { paid }) => sum + paid, 0) / Math.max(1, run.score)));
  const cells = [
    String(mid(all.map((run) => run.score))).padStart(9), `${Math.round(100 * (1 - caught.length / runs))}%`.padStart(5), (caught.length ? mid(caught.map((run) => run.clock)).toFixed(1) : '-').padStart(6),
    mean(all.map((run) => run.hauls)).toFixed(1).padStart(6), (mean(all.map((run) => run.eaten)) / Math.max(0.1, mean(all.map((run) => run.hauls)))).toFixed(1).padStart(5), String(mid(all.map((run) => run.best?.paid ?? 0))).padStart(8),
    mean(all.map((run) => run.closeCalls)).toFixed(1).padStart(5), mean(all.map((run) => run.toys?.home.length ?? 0)).toFixed(1).padStart(5), (first('eat').length ? mid(first('eat')).toFixed(1) : '-').padStart(6), (first('bite').length ? mid(first('bite')).toFixed(1) : '-').padStart(6),
    [[0, 12], [12, 24], [24, 36], [36, 48], [48, 58.4], [58.4, 99]].map(([from, to]) => String(Math.round(100 * share(from, to))).padStart(2)).join('/').padStart(18),
  ];
  return `${name.padEnd(18)}${cells.join(' ')}  ${Object.entries(by).map(([danger, times]) => `${danger} ${times.toFixed(1)}`).join(' ')}`;
}

if (isMainThread) {
  const runs = Number(process.argv[2] ?? 400); const only = process.argv[3]?.split(','); const names = Object.keys(KINDS).filter((name) => !only || only.includes(name)); const lines = {};
  console.log(`${'player'.padEnd(18)}    score  60 s caught  hauls  each    best close  toys  first   bite  share of 5 levels and the last gold`);
  const work = async () => { while (names.length) { const name = names.shift(); lines[name] = await new Promise((done, fail) => { const worker = new Worker(new URL(import.meta.url), { workerData: { name, runs } }); worker.once('message', done); worker.once('error', fail); }); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, work));
  for (const name of Object.keys(KINDS)) if (lines[name]) console.log(lines[name]);
} else parentPort.postMessage(measure(workerData.name, workerData.runs));
