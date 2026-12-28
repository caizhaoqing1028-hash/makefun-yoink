// node tests/measure.mjs [runs]: how different ways of playing do, over many nights at the bar
import { holdsForever, masher, play, timid, watchful } from './players.mjs';
const runs = Number(process.argv[2] ?? 400);
const kinds = {
  'mashes the key   ': (s) => masher(s), 'never lets go    ': () => holdsForever(), 'timid, one piece ': (s) => timid(s),
  'beginner         ': (s) => watchful({ spare: 0.3, shaky: 0.28, blind: 0.22, seed: s }), 'average          ': (s) => watchful({ spare: 0.26, shaky: 0.2, blind: 0.08, seed: s }),
  'good             ': (s) => watchful({ spare: 0.18, shaky: 0.1, blind: 0.02, seed: s }), 'brave            ': (s) => watchful({ spare: 0.09, shaky: 0.05, seed: s }),
  'gold after 0.18 s': (s) => watchful({ reacts: 0.18, seed: s }), 'gold after 0.24 s': (s) => watchful({ reacts: 0.24, seed: s }), 'gold after 0.30 s': (s) => watchful({ reacts: 0.3, seed: s }),
  'perfect          ': (s) => watchful({ spare: 0.05, shaky: 0.0, seed: s }), 'good, stops at 3 ': (s) => watchful({ spare: 0.18, shaky: 0.1, blind: 0.02, enough: 3, seed: s }),
};
const mid = (list) => list.slice().sort((a, b) => a - b)[Math.floor(list.length / 2)];
console.log('player             score(median)   reaches 60 s   caught at   hauls  pieces/haul  best haul  close  first points  first bite');
for (const [name, make] of Object.entries(kinds)) {
  const all = []; for (let s = 1; s <= runs; s += 1) all.push(play(make(s * 7 + 1), s * 13 + 5));
  const caught = all.filter((r) => r.over === 'caught'); const first = all.map((r) => r.log.find((e) => e.type === 'eat')?.at).filter(Boolean); const bite = all.map((r) => r.log.find((e) => e.type === 'bite')?.at).filter(Boolean);
  const by = {}; for (const r of all) for (const e of r.log) if (e.type === 'bite') by[e.danger] = (by[e.danger] ?? 0) + 1;
  console.log(name, String(mid(all.map((r) => r.score))).padStart(9), `${Math.round(100 * (1 - caught.length / runs))}%`.padStart(13), (caught.length ? mid(caught.map((r) => r.clock)).toFixed(1) : '-').padStart(12), (all.reduce((t, r) => t + r.hauls, 0) / runs).toFixed(1).padStart(8), (all.reduce((t, r) => t + r.eaten, 0) / Math.max(1, all.reduce((t, r) => t + r.hauls, 0))).toFixed(1).padStart(9), String(mid(all.map((r) => r.bestHaul))).padStart(12), (all.reduce((t, r) => t + r.closeCalls, 0) / runs).toFixed(1).padStart(7), (first.length ? mid(first).toFixed(1) : '-').padStart(9), (bite.length ? mid(bite).toFixed(1) : '-').padStart(12), '  ', Object.entries(by).map(([k, v]) => `${k} ${(v / runs).toFixed(1)}`).join(', '));
}
