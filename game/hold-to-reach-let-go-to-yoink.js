// YOINK! One key. Title, 60 seconds of play, the report of the night, and the same key starts again.
// The rules, in the order to read them:
import './longer-arm-bigger-haul-bigger-risk.js';
import './a-close-call-doubles-the-haul.js';
import './5-levels-each-faster-new-dangers.js';
import './last-10-seconds-pay-double.js';
import './a-row-of-gold-teeth-right-behind.js';
import './danger-1-snapper.js';
import './danger-2-swordfish.js';
import './danger-3-octopus.js';
import './danger-4-chef.js';
import './danger-5-bomb.js';
import './danger-6-searchlight.js';
import './danger-7-mama.js';
import { jolt } from './hit-stop-squash-flying-rice.js';
// and what this file needs to run them:
import { START_SECONDS, drawTitle } from './title-steals-from-mamas-mouth.js';
import { newRun, stepRun } from './a-60-second-run.js';
import { LESSONS } from './a-close-call-doubles-the-haul.js';
import { dangerIn, drawPlay, newView, ringTheBell, stepView } from './play-screen.js';
import { drawGameOver } from './game-over-who-got-you-score-rank-again.js';
import { listen } from './one-key.js';
import { floorsOf, newBelts } from './5-levels-each-faster-new-dangers.js';
import { HIGH, WIDE } from './sushi-bar.js';
import { loadPictures, bloom, put, setDetail } from './neon-ink.js';
import { hear, isMuted, openSound, playMusic, toggleMute, wakeSound } from './sound.js';
import { paintPlaces } from './8-floors-from-sushi-bar-to-golden-vault.js';
import { rehearse } from './dress-rehearsal.js';
import { WAITS, dim, drawShow, newShow, stepShow } from './nobody-plays-so-the-cat-does.js';
import { LEVELS, newPace } from './keeps-up.js';
import { say, shout } from './labels.js';

const STEP = 1 / 120;
const BEST_KEY = 'yoink-best'; const NIGHT_KEY = 'yoink-night';
const WELCOME = 'YOINK! Hold Space to reach, let go to yoink. Press Space to start.';
const ADMIRED = 40; // seconds, and the photograph makes way for the title
const LAST_LOOK = { caught: 1.0, time: 1.15 }; // seconds of the last moment before the photograph
const canvas = document.getElementById('bar');
const pen = canvas.getContext('2d', { alpha: false });
const said = document.getElementById('said');
const key = listen(canvas);

const game = { screen: 'title', time: 0, since: 0, run: null, next: null, view: null, spare: 0, paused: false, taught: false, lessons: read(BEST_KEY) ? 0 : LESSONS, belts: newBelts(), best: read(BEST_KEY), night: read(NIGHT_KEY), result: null, show: null, shows: 0 };

function read(what) { try { return Number(window.localStorage.getItem(what)) || 0; } catch { return 0; } }
function keep(what, number) { try { window.localStorage.setItem(what, String(number)); } catch { /* then it lasts until the page closes */ } }
const tell = (words) => { said.textContent = words; };

function go(screen) { game.screen = screen; game.since = 0; }

/** Another night, and the lift stops at other floors. */
function tonight() { const seed = Math.floor(Math.random() * 4294967296); return newRun(seed, game.lessons, floorsOf(game.night, seed)); }

export function startRun(seed, floors) {
  game.run = seed !== undefined ? newRun(seed, 0, floors) : game.next ?? tonight(); game.next = null; game.view = newView(game.best); game.spare = 0;
  go('play'); tell('Go! 60 seconds, 3 lives.');
}

/** The same key, straight into a run. */
function again() { startRun(); jolt(game.view.feel, 0, 0.7); playMusic('on', true); }
/** How long the title waits before the house plays by itself. */
const wait = () => WAITS[Math.min(game.shows, 1)];

function finish() {
  const { run } = game; const record = run.score > game.best;
  if (record) { game.best = run.score; keep(BEST_KEY, run.score); }
  game.night += 1; keep(NIGHT_KEY, game.night);
  game.next = tonight(); const fresh = game.next.floors.filter((floor) => !run.floors.includes(floor)).length;
  game.result = { fresh, score: run.score, best: game.best, record, eaten: run.eaten, bestHaul: run.bestHaul, bestCount: run.bestCount, how: run.over, by: run.by, lost: run.lost, level: run.level + 1, seconds: Math.floor(run.clock) };
  go('over'); hear({ type: 'photo', how: run.over, record }); playMusic('later');
  tell(`Game over. Score ${run.score}. Best ${game.best}. ${fresh ? `The next night has ${fresh} new floors. ` : ''}Press Space to play again.`);
}

function update(dt) {
  const pressed = key.takePress();
  for (const tap of key.takeTaps()) if (tap === 'KeyM') toggleMute(); else if (game.screen === 'play') { game.paused = !game.paused; playMusic(game.paused ? 'off' : 'on'); }
  if (pressed) { wakeSound(); if (game.paused) { game.paused = false; playMusic('on'); return; } }
  if (game.paused) return;
  game.time += dt; game.since += dt;
  if (game.screen === 'title') {
    for (const belt of game.belts) belt.moved += 60 * dt;
    if (pressed) { game.next = tonight(); go('starting'); hear({ type: 'first-yoink' }); } else if (game.since > wait()) { game.show = newShow(game.night + game.shows); game.shows += 1; go('show'); }
  } else if (game.screen === 'show') {
    if (pressed) again(); else if (!stepShow(game.show, dt)) go('title');
  } else if (game.screen === 'starting') {
    if (game.since >= START_SECONDS) { startRun(); playMusic('on', true); }
  } else if (game.screen === 'play') {
    game.spare += dt;
    while (game.spare >= STEP) { stepRun(game.run, STEP, key.held); game.spare -= STEP; if (game.run.over) break; }
    stepView(game.view, game.run, dt, hear);
    if (game.run.hauls > 0) game.taught = true;
    game.lessons = Math.min(game.lessons, game.run.lessons);
    if (game.run.over) { go('ending'); playMusic('off'); if (game.run.over === 'time') ringTheBell(game.view); }
  } else if (game.screen === 'ending') {
    game.run.freeze = Math.max(0, game.run.freeze - dt); stepView(game.view, game.run, dt, hear);
    if (game.since > LAST_LOOK[game.run.over]) finish();
  } else if (game.screen === 'over') {
    if (pressed && game.since > 0.4) again(); else if (game.since > ADMIRED) { go('title'); playMusic('off'); tell(WELCOME); }
  }
}

/** What a newcomer is told: hold, let go, and then the trick that pays. */
function hint() {
  const { run } = game; if (game.taught && !run.lessons || game.screen !== 'play') return '';
  if (run.golden) return '';
  if (game.taught) return run.lessons === LESSONS && game.view.ring ? 'wait' : '';
  if (run.arm.phase === 'home' && run.arm.load.length === 0) return 'hold';
  return run.arm.phase === 'reach' && (run.arm.load.length >= 2 || dangerIn(run).soon < 1) ? 'let go' : '';
}

export function draw() {
  const scale = canvas.width / WIDE;
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  if (game.screen === 'show') drawShow(pen, game.show);
  else if (game.screen === 'title' || game.screen === 'starting') drawTitle(pen, { time: game.time, gone: game.screen === 'starting' ? game.since : -1, best: game.best, belts: game.screen === 'starting' ? game.next.belts : game.belts, run: game.next, sound: !isMuted() });
  else if (game.screen === 'over') drawGameOver(pen, game.result, game.since, game.time);
  else drawPlay(pen, game.run, game.view, { hint: hint(), hud: game.screen === 'play' ? Math.min(1, game.since / 0.22) : 1 });
  if (game.screen === 'title') dim(pen, Math.min(wait() - game.since, game.shows || game.run ? game.since : 1)); else if (game.screen === 'over') dim(pen, ADMIRED - game.since);
  if (game.paused) { pen.fillStyle = 'rgba(6,3,34,0.66)'; pen.fillRect(0, 0, WIDE, HIGH); shout(pen, 'PAUSED', 640, 360, 130, { face: '#ffffff', side: '#3a22d8' }); say(pen, 'SPACE: BACK TO THE SUSHI', 640, 470, 36, '#ffd84a', { align: 0.5 }); }
  if (look.haze) bloom(pen, canvas, 0.32, 12 * scale);
}

let look = LEVELS[0]; // how much this computer can do
function fit() {
  const room = Math.min(window.innerWidth / WIDE, window.innerHeight / HIGH);
  const sharp = Math.min(look.dots, Math.max(1, room * Math.min(2, window.devicePixelRatio || 1)));
  canvas.width = Math.round(WIDE * sharp); canvas.height = Math.round(HIGH * sharp);
  canvas.style.width = `${Math.floor(WIDE * room)}px`; canvas.style.height = `${Math.floor(HIGH * room)}px`;
  pen.imageSmoothingQuality = 'high'; if (look === LEVELS[0]) setDetail(Math.min(1.5, sharp)); // what has been painted is good enough for a smaller picture
}

/** While the pictures come in and the night is rehearsed, the arm is already on its way to the first piece of sushi. */
function loading(share) {
  const scale = canvas.width / WIDE; const paw = 1120 - 850 * share; const y = HIGH / 2; pen.setTransform(scale, 0, 0, scale, 0, 0); pen.fillStyle = '#0a0630'; pen.fillRect(0, 0, WIDE, HIGH);
  put(pen, 'plate', 196, y, 0, 1.18); put(pen, 'sushi-salmon', 196, y - 4, 0, 1.24);
  pen.lineCap = 'round'; for (const [wide, color] of [[104, 'rgba(40,190,255,0.07)'], [86, 'rgba(40,190,255,0.12)'], [70, 'rgba(40,190,255,0.2)'], [58, '#38e4ff'], [49, '#1d1c86'], [36, '#2b2cb4'], [12, '#5a68ea']]) {
    pen.strokeStyle = color; pen.lineWidth = wide; pen.beginPath(); pen.moveTo(WIDE + 90, y - (wide < 20 ? 9 : 0)); pen.lineTo(paw + 40, y - (wide < 20 ? 9 : 0)); pen.stroke();
  }
  put(pen, 'cat-paw-left', paw, y, 0, 1.06);
}

async function open() {
  fit(); window.addEventListener('resize', fit);
  await loadPictures('./art/', (share) => loading(share * 0.4));
  paintPlaces(); openSound(); await rehearse(pen, (share) => loading(0.4 + share * 0.6));
  tell(WELCOME);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { playMusic('off'); if (game.screen === 'play') game.paused = true; } else if (game.screen === 'over') playMusic('later'); });
  window.__ready = true;
  const asked = new URLSearchParams(window.location.search); // for the tests and the camera
  if (asked.has('still') || asked.has('test')) window.yoink = { game, draw, loading, startRun, finish, go, key, update };
  if (asked.has('still')) { draw(); return; }
  let last = performance.now(); const pace = newPace((level) => { look = level; fit(); });
  const frame = (now) => { requestAnimationFrame(frame); const took = (now - last) / 1000; last = now; pace.took(took); update(Math.min(0.1, took)); draw(); };
  requestAnimationFrame(frame);
}
open();
