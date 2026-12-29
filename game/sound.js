// Every sound is made here, from oscillators and noise: no sound files. With every level the tune gains a player and goes
// up half a tone, and the whole drum kit comes in for the last ten seconds. M turns it all off.
import { beltX } from './sushi-bar.js';

let air = null; let master = null; let music = null; let hiss = null; let door = null; let muted = false;
let beat = 0; let nextAt = 0; let playing = false; let timer = 0; let stage = 0; let floor = 'bar'; let rush = false; let heat = 0;
let stretch = null; let roll = null; let rotor = null; let cold = null; let blaze = false;
const LOUD = 1.25;
const BAND = 0.26; // the band plays under everything that matters

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; if (door) door.gain.setTargetAtTime(muted ? 0 : 1, air.currentTime, 0.02); }

/** The room the bar is in: a short echo made of noise that dies away, not the same on the left as on the right. */
function roomEcho() {
  const long = Math.floor(air.sampleRate * 0.6); const echo = air.createBuffer(2, long, air.sampleRate); const room = air.createConvolver();
  for (const ear of [0, 1]) {
    const data = echo.getChannelData(ear); let seed = 11 + ear * 977; let soft = 0; let slow = 0;
    for (let index = 0; index < long; index += 1) { seed = (seed * 16807) % 2147483647; soft += (seed / 1073741823.5 - 1 - soft) * 0.42; slow += (soft - slow) * 0.03; data[index] = (soft - slow) * Math.exp((-9 * index) / air.sampleRate) * Math.min(1, index / 500); }
  }
  room.buffer = echo; return room;
}

/** Opening the loudspeaker takes a quarter of a second, so it is done while the pictures load, not at the first key. */
export function openSound() {
  const Air = window.AudioContext ?? window.webkitAudioContext;
  if (air || !Air) return;
  try { air = new Air(); } catch { return; }
  const squeeze = air.createDynamicsCompressor(); squeeze.threshold.value = -9; squeeze.knee.value = 8; squeeze.ratio.value = 8; squeeze.attack.value = 0.002; squeeze.release.value = 0.12;
  const round = air.createWaveShaper(); round.curve = Float32Array.from({ length: 1025 }, (_, index) => { const x = index / 512 - 1; const far = Math.abs(x); return Math.sign(x) * (far < 0.7 ? far : 0.7 + 0.28 * Math.tanh((far - 0.7) / 0.28)); }); squeeze.connect(round); // a peak is bent, never cut off
  door = air.createGain(); door.gain.value = muted ? 0 : 1; round.connect(door); door.connect(air.destination);
  master = air.createGain(); master.gain.value = LOUD; master.connect(squeeze);
  music = air.createGain(); music.gain.value = BAND; cold = air.createBiquadFilter(); cold.type = 'lowpass'; cold.frequency.value = 20000; cold.Q.value = 0.4; music.connect(cold); cold.connect(master);
  const room = roomEcho(); room.connect(squeeze); for (const [from, share] of [[master, 0.13], [music, 0.3]]) { const send = air.createGain(); send.gain.value = share; from.connect(send); send.connect(room); } // the band sits further back
  hiss = air.createBuffer(1, air.sampleRate, air.sampleRate); const data = hiss.getChannelData(0); let seed = 1;
  for (let index = 0; index < data.length; index += 1) { seed = (seed * 16807) % 2147483647; data[index] = (seed / 1073741823.5) - 1; }
}
/** The band holds its breath for a moment, so that the hit is heard. */
function hush(depth, seconds) { const { gain } = music; const now = air.currentTime; gain.cancelScheduledValues(now); gain.setTargetAtTime(BAND * depth, now, 0.012); gain.setTargetAtTime(BAND, now + seconds, 0.12); }
/** While everything is frozen the band plays as if from under the ice. */
function chill(on) { cold.frequency.cancelScheduledValues(air.currentTime); cold.frequency.setTargetAtTime(on ? 520 : 20000, air.currentTime, on ? 0.08 : 0.2); }
/** From -1, the far left of the picture, to 1; the ears get most of the way there. */
const earOf = (x) => Math.max(-0.75, Math.min(0.75, (x / 640 - 1) * 0.75));
function aside(last, ear, out) { if (!ear || !air.createStereoPanner) { last.connect(out); return; } const pan = air.createStereoPanner(); pan.pan.value = ear; last.connect(pan); pan.connect(out); }
/** A page may only make a sound once a key has been pressed. */
export function wakeSound() { openSound(); if (air && air.state === 'suspended') air.resume(); }

/** Up fast, a moment at the top, then away. */
function swell(gain, loud, start, soft, long) {
  gain.setValueAtTime(0, start); gain.linearRampToValueAtTime(loud, start + soft); gain.setValueAtTime(loud, start + soft + Math.min(0.03, long * 0.2));
  gain.exponentialRampToValueAtTime(loud * 0.012, start + long); gain.linearRampToValueAtTime(0, start + long + 0.015);
}

/** One note. `to` slides the pitch; `shape` is the wave. */
function note({ hz, to = hz, at = 0, long = 0.12, loud = 0.2, shape = 'triangle', soft = 0.004, out = master, low = 0, bend = long, ear = 0 }) {
  const start = air.currentTime + at; const voice = air.createOscillator(); const level = air.createGain();
  voice.type = shape; voice.frequency.setValueAtTime(hz, start); if (to !== hz) voice.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + bend);
  swell(level.gain, loud, start, soft, long);
  let last = level; if (low) { const filter = air.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = low; level.connect(filter); last = filter; }
  voice.connect(level); aside(last, ear, out); voice.start(start); voice.stop(start + long + 0.03);
}
/** A breath of noise through a filter that slides from `hz` to `to`. */
function breath({ hz = 2000, to = hz, at = 0, long = 0.15, loud = 0.2, kind = 'bandpass', sharp = 1.2, out = master, soft = 0.003, ear = 0 }) {
  const start = air.currentTime + at; const source = air.createBufferSource(); const filter = air.createBiquadFilter(); const level = air.createGain();
  source.buffer = hiss; source.loop = true; filter.type = kind; filter.Q.value = sharp; filter.frequency.setValueAtTime(hz, start); filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), start + long);
  swell(level.gain, loud, start, soft, long);
  source.connect(filter); filter.connect(level); aside(level, ear, out); source.start(start, (start * 7.3) % 0.8); source.stop(start + long + 0.03);
}
/** The key everything is in: half a tone higher on every floor. */
const lift = () => 2 ** (stage / 12);
const pitch = (steps, from = 220) => from * lift() * 2 ** (steps / 12);
const CLIMB = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 29, 31];

/** The arm creaks upward for as long as it grows. */
function startStretch() {
  stopStretch();
  const voice = air.createOscillator(); const wobble = air.createOscillator(); const depth = air.createGain(); const level = air.createGain(); const filter = air.createBiquadFilter();
  voice.type = 'sawtooth'; voice.frequency.setValueAtTime(150, air.currentTime); voice.frequency.linearRampToValueAtTime(520, air.currentTime + 1.25); voice.frequency.linearRampToValueAtTime(640, air.currentTime + 4);
  wobble.frequency.value = 17; depth.gain.value = 9; wobble.connect(depth); depth.connect(voice.frequency);
  filter.type = 'bandpass'; filter.frequency.value = 900; filter.Q.value = 1.4; level.gain.value = 0.0001; level.gain.exponentialRampToValueAtTime(0.05, air.currentTime + 0.05);
  voice.connect(filter); filter.connect(level); level.connect(master); voice.start(); wobble.start(); stretch = { voice, wobble, level };
}
function stopStretch() { if (!stretch) return; const { voice, wobble, level } = stretch; level.gain.cancelScheduledValues(air.currentTime); level.gain.setTargetAtTime(0.0001, air.currentTime, 0.015); voice.stop(air.currentTime + 0.1); wobble.stop(air.currentTime + 0.1); stretch = null; }

/** A roll on the snare that swells until the row of gold lands. */
function startRoll(seconds) {
  stopRoll();
  const now = air.currentTime; const end = now + seconds; const source = air.createBufferSource(); const filter = air.createBiquadFilter(); const sticks = air.createGain(); const hands = air.createOscillator(); const depth = air.createGain(); const level = air.createGain();
  source.buffer = hiss; source.loop = true; filter.type = 'bandpass'; filter.Q.value = 0.6; filter.frequency.setValueAtTime(900, now); filter.frequency.linearRampToValueAtTime(2300, end);
  hands.type = 'sawtooth'; hands.frequency.setValueAtTime(19, now); hands.frequency.linearRampToValueAtTime(27, end); depth.gain.value = -0.5; sticks.gain.value = 0.5; hands.connect(depth); depth.connect(sticks.gain);
  level.gain.setValueAtTime(0.0001, now); level.gain.linearRampToValueAtTime(0.09, now + seconds * 0.4); level.gain.linearRampToValueAtTime(0.42, end); level.gain.setTargetAtTime(0.0001, end, 0.03);
  source.connect(filter); filter.connect(sticks); sticks.connect(level); level.connect(master); source.start(now); hands.start(now); source.stop(end + 0.2); hands.stop(end + 0.2); roll = { source, hands, level };
}
/** Blades that beat the air, nearer and nearer. */
function startRotor() {
  stopRotor();
  const now = air.currentTime; const source = air.createBufferSource(); const filter = air.createBiquadFilter(); const blades = air.createGain(); const turn = air.createOscillator(); const depth = air.createGain(); const level = air.createGain();
  source.buffer = hiss; source.loop = true; filter.type = 'lowpass'; filter.frequency.setValueAtTime(260, now); filter.frequency.linearRampToValueAtTime(720, now + 1); filter.Q.value = 1.6;
  turn.type = 'sawtooth'; turn.frequency.setValueAtTime(11, now); turn.frequency.linearRampToValueAtTime(13.5, now + 0.9); depth.gain.value = -0.55; blades.gain.value = 0.5; turn.connect(depth); depth.connect(blades.gain);
  level.gain.setValueAtTime(0.0001, now); level.gain.linearRampToValueAtTime(0.62, now + 0.8); source.connect(filter); filter.connect(blades); blades.connect(level); aside(level, -0.45, master); source.start(now); turn.start(now); source.stop(now + 9); turn.stop(now + 9); rotor = { level };
}
function stopRotor() { if (!rotor) return; rotor.level.gain.cancelScheduledValues(air.currentTime); rotor.level.gain.setTargetAtTime(0.0001, air.currentTime, 0.16); rotor = null; }
function stopRoll() { if (!roll) return; roll.level.gain.cancelScheduledValues(air.currentTime); roll.level.gain.setTargetAtTime(0.0001, air.currentTime, 0.02); roll = null; }

/** A voice from deep inside a full cat. */
function burp(count) {
  const now = air.currentTime; const long = Math.min(0.75, 0.32 + count * 0.022); const voice = air.createOscillator(); const flap = air.createOscillator(); const depth = air.createGain(); const throat = air.createBiquadFilter(); const level = air.createGain();
  voice.type = 'sawtooth'; voice.frequency.setValueAtTime(84, now); voice.frequency.linearRampToValueAtTime(122, now + long * 0.35); voice.frequency.linearRampToValueAtTime(58, now + long);
  flap.type = 'square'; flap.frequency.setValueAtTime(34, now); flap.frequency.linearRampToValueAtTime(19, now + long); depth.gain.value = 21; flap.connect(depth); depth.connect(voice.frequency);
  throat.type = 'bandpass'; throat.Q.value = 2.4; throat.frequency.setValueAtTime(320, now); throat.frequency.linearRampToValueAtTime(760, now + long * 0.45); throat.frequency.linearRampToValueAtTime(260, now + long);
  swell(level.gain, 0.95, now, 0.03, long); voice.connect(throat); throat.connect(level); level.connect(master); voice.start(now); flap.start(now); voice.stop(now + long + 0.05); flap.stop(now + long + 0.05);
}

/** The rockets on the wrist light up. */
function thrust(from, to, long) { breath({ hz: from, to, long, loud: 0.5, sharp: 0.6, soft: 0.02 }); breath({ hz: 150, to: 90, long: long * 0.8, loud: 0.45, kind: 'lowpass', soft: 0.01 }); }

const SOUNDS = {
  'first-yoink': () => { breath({ hz: 600, to: 5200, long: 0.2, loud: 0.3 }); note({ hz: 240, to: 1100, long: 0.2, loud: 0.22, shape: 'sawtooth', low: 2600 }); note({ hz: 120, to: 60, at: 0.17, long: 0.12, loud: 0.5, shape: 'sine' }); SOUNDS.eat({ count: 4 }, 0.24); for (let index = 0; index < 5; index += 1) note({ hz: 190 - index * 14, to: 90, at: 0.34 + index * 0.06, long: 0.1, loud: 0.22, shape: 'sine' }); },
  reach: ({ swift }) => { startStretch(); if (swift) thrust(260, 2400, 0.42); },
  'let-go': ({ count, swift }) => { stopStretch(); if (swift) thrust(1800, 320, 0.3); breath({ hz: 700, to: 4800, long: 0.17, loud: 0.42 + Math.min(0.3, count * 0.04) }); note({ hz: 260, to: 900 + count * 60, long: 0.16, loud: 0.24, shape: 'sawtooth', low: 2600 }); },
  stick: ({ count, kind, x = 640 }) => { const step = CLIMB[Math.min(CLIMB.length - 1, count - 1)]; const ear = earOf(x); note({ hz: pitch(step, 440), long: 0.2, loud: 0.3, ear }); note({ hz: pitch(step, 880), long: 0.12, loud: 0.12, shape: 'sine', ear }); breath({ hz: 1400, to: 500, long: 0.05, loud: 0.14, ear }); if (kind === 'fried') for (let index = 0; index < 5; index += 1) breath({ hz: 3600 + (index % 2) * 1600, to: 2200, long: 0.03, loud: 0.42, at: index * 0.026, sharp: 3, ear }); // crisp
    if (kind === 'bomb') { breath({ hz: 5200, to: 7600, long: 0.95, loud: 0.24, sharp: 1.4, soft: 0.02, ear }); note({ hz: 1900, long: 0.04, loud: 0.2, shape: 'square', low: 5200, ear }); }
    if (kind === 'life' || TOY_SOUNDS[kind]) for (const [index, steps] of [0, 7, 12].entries()) note({ hz: pitch(steps, 587), at: index * 0.06, long: 0.34, loud: 0.16, shape: 'sine' }); if (kind === 'gold' || kind === 'gilded') for (let index = 0; index < 4; index += 1) note({ hz: pitch([12, 16, 19, 24][index], 660), at: index * 0.045, long: 0.2, loud: 0.1, shape: 'sine' }); },
  eat: ({ count, close, gold }, at = 0) => {
    breath({ hz: 900, to: 240, at, long: 0.07, loud: 0.34 }); note({ hz: 170, to: 70, at, long: 0.1, loud: 0.42, shape: 'sine' }); breath({ hz: 1100, to: 300, at: at + 0.09, long: 0.06, loud: 0.22 });
    const coins = Math.min(9, 1 + count); for (let index = 0; index < coins; index += 1) note({ hz: pitch(CLIMB[Math.min(CLIMB.length - 1, index + (gold ? 3 : 0))], 660), at: at + 0.06 + index * 0.042, long: 0.18, loud: 0.13, shape: index % 2 ? 'triangle' : 'square', low: 4200 });
    if (close) for (const step of [0, 4, 7, 12]) note({ hz: pitch(step, 880), at: at + 0.1, long: 0.4, loud: 0.08, shape: 'sine' });
  },
  count: ({ beat, times = 2, x }) => { const up = lift() * 2 ** (CLIMB[times - 2] / 12) * (beat === 3 ? 1 : 1.335); const ear = earOf(x); note({ hz: 1047 * up, to: 960 * up, long: 0.07, loud: 0.3, soft: 0.001, ear }); note({ hz: 2620 * up, long: 0.03, loud: 0.1, shape: 'sine', soft: 0.001, ear }); breath({ hz: 3400, long: 0.02, loud: 0.2, sharp: 2, ear }); }, // tock, tock, and then it is golden
  'gold-row': ({ lands }) => { hush(0.3, lands); for (let index = 0; index < 4; index += 1) for (const [times, loud] of [[1, 0.2], [2.76, 0.05]]) note({ hz: pitch([0, 4, 7, 12][index], 880) * times, at: index * 0.1, long: 0.5, loud, shape: 'sine' }); startRoll(lands); },
  jackpot: () => {
    hush(0.2, 0.5); breath({ hz: 7000, to: 3000, long: 0.8, loud: 0.3, kind: 'highpass', sharp: 0.5 }); note({ hz: 140, to: 48, long: 0.3, loud: 0.7, shape: 'sine' });
    for (const step of [0, 4, 7, 12]) note({ hz: pitch(step, 440), long: 0.55, loud: 0.1, shape: 'sawtooth', low: 2600 });
    for (let index = 0; index < 11; index += 1) note({ hz: pitch([12, 16, 19, 24][index % 4] + 12 * Math.floor(index / 8), 440), at: 0.06 + index * 0.05, long: 0.14, loud: 0.12, shape: 'square', low: 5200 });
  },
  swallowed: () => { note({ hz: 74, to: 30, long: 0.42, loud: 0.95, shape: 'sine', soft: 0.004 }); breath({ hz: 260, to: 90, long: 0.34, loud: 0.5, kind: 'lowpass', soft: 0.004 }); for (const ear of [-0.6, 0.6]) breath({ hz: 2600, to: 900, at: 0.1, long: 0.5, loud: 0.12, sharp: 0.8, ear }); }, // a cat with a good lid
  'toy-comes': ({ belt }) => { const ear = earOf(beltX(belt)); [12, 19, 24].forEach((step, index) => { note({ hz: pitch(step, 880), at: index * 0.09, long: 0.3, loud: 0.16, shape: 'sine', ear }); note({ hz: pitch(step, 881.5), at: index * 0.09 + 0.012, long: 0.26, loud: 0.07, ear }); }); },
  toy: ({ kind }) => TOY_SOUNDS[kind](),
  'toy-fades': () => { for (let index = 0; index < 5; index += 1) note({ hz: pitch(19 - index * 2, 880), at: index * 0.2, long: 0.07, loud: 0.2, shape: 'square', low: 4200 }); },
  'toy-over': ({ kind }) => {
    if (kind === 'ice') { chill(false); for (let index = 0; index < 7; index += 1) breath({ hz: 5200 - index * 420, long: 0.035, loud: 0.42, at: index * index * 0.008, sharp: 5, ear: index % 2 ? 0.5 : -0.5 }); for (const hz of [2380, 3170, 4210]) note({ hz, at: 0.05, long: 0.3, loud: 0.07, shape: 'sine' }); return; }
    blaze = false; note({ hz: 520, to: 170, long: 0.3, loud: 0.16, shape: 'triangle' });
  },
  pop: ({ times, x }) => { const ear = earOf(x); hush(0.1, 0.3); note({ hz: 380, to: 2300, long: 0.05, loud: 0.6, shape: 'sine', soft: 0.001, ear }); breath({ hz: 5200, to: 1500, long: 0.06, loud: 0.5, ear }); for (let index = 0; index < 5; index += 1) note({ hz: 700 + index * 260, to: 1500 + index * 330, at: 0.09 + index * 0.05, long: 0.06, loud: 0.16, shape: 'sine', ear: index % 2 ? 0.4 : -0.4 }); SOUNDS.close({ times }); },
  life: () => { [0, 4, 7, 12, 16].forEach((step, index) => { note({ hz: pitch(step, 587), at: 0.05 + index * 0.07, long: index === 4 ? 0.6 : 0.2, loud: 0.2, shape: 'triangle' }); note({ hz: pitch(step + 12, 587), at: 0.05 + index * 0.07, long: index === 4 ? 0.5 : 0.14, loud: 0.06, shape: 'sine' }); }); },
  golden: ({ times = 2, x, lesson = 0 }) => { if (lesson) { hush(0.4, 0.3); note({ hz: 330, to: 82, long: 0.55, loud: 0.3, shape: 'sine' }); breath({ hz: 2600, to: 260, long: 0.6, loud: 0.26, soft: 0.03 }); } // time slows down
    const up = lift() * 2 ** (CLIMB[times - 2] / 12); const ear = earOf(x); note({ hz: 2093 * up, long: 0.2, loud: 0.3, shape: 'sine', soft: 0.001, ear }); note({ hz: 3136 * up, at: 0.03, long: 0.16, loud: 0.14, shape: 'sine', soft: 0.001, ear }); }, // ting: now
  cooled: () => { breath({ hz: 1500, to: 260, long: 0.3, loud: 0.12 }); },
  burp: ({ count }) => burp(count),
  hat: ({ back }) => { // it whistles down, and lands with a puff
    const at = back ? 0 : 0.2; if (!back) note({ hz: 1500, to: 520, long: 0.2, loud: 0.1, shape: 'sine', soft: 0.02, ear: 0.5 });
    breath({ hz: 620, to: 170, at, long: 0.09, loud: back ? 0.3 : 0.5, kind: 'lowpass', ear: 0.5 }); note({ hz: 330, to: 215, at, long: 0.09, loud: back ? 0.16 : 0.28, ear: 0.5 });
  },
  plate: ({ record }) => { (record ? [0, 7, 12, 16, 19, 24] : [7, 12, 19]).forEach((step, index, all) => note({ hz: pitch(step, 440), at: index * 0.075, long: index === all.length - 1 ? 0.45 : 0.14, loud: 0.17, shape: 'triangle' })); },
  empty: () => { stopStretch(); note({ hz: 220, to: 150, long: 0.12, loud: 0.1 }); },
  miss: ({ danger, x }) => { if (danger === 'snapper') { const ear = earOf(x); breath({ hz: 2600, to: 700, long: 0.06, loud: 0.4, ear }); note({ hz: 420, to: 150, long: 0.07, loud: 0.22, shape: 'square', low: 1800, ear }); } },
  close: ({ times = 2 }) => { const up = lift() * 2 ** (CLIMB[times - 2] / 12); hush(0.15, 0.32); note({ hz: 1320 * up, to: 2640 * up, long: 0.35, loud: 0.24, shape: 'sine' }); note({ hz: 660 * up, to: 1320 * up, long: 0.35, loud: 0.14 }); breath({ hz: 6000, to: 900, long: 0.4, loud: 0.3, soft: 0.02 });
    for (let index = 0; index < times - 2; index += 1) note({ hz: pitch(CLIMB[times - 2 + index], 1320), at: 0.1 + index * 0.05, long: 0.22, loud: 0.12, shape: 'square', low: 5000 }); // hotter and hotter
    note({ hz: 90, to: 50, long: 0.3, loud: 0.4, shape: 'sine' }); },
  bite: ({ danger }) => {
    stopStretch(); hush(0, 0.62); breath({ hz: 3000, to: 200, long: 0.16, loud: 0.6 }); note({ hz: 150, to: 38, long: 0.3, loud: 0.8, shape: 'sine' }); note({ hz: 90, to: 45, long: 0.25, loud: 0.3, shape: 'square', low: 700 });
    // the cat has something to say about it
    note({ hz: 520, to: 980, at: 0.12, long: 0.2, bend: 0.12, loud: 0.2, shape: 'sawtooth', low: 2200 }); note({ hz: 980, to: 340, at: 0.29, long: 0.42, loud: 0.22, shape: 'sawtooth', low: 1700 });
    if (danger === 'chef') note({ hz: 2100, to: 1900, long: 0.7, loud: 0.12, shape: 'sine' });
    if (danger === 'searchlight') for (const at of [0, 0.34]) { note({ hz: 620, to: 1240, bend: 0.14, at: 0.1 + at, long: 0.17, loud: 0.2, shape: 'square', low: 2600 }); note({ hz: 1240, to: 620, bend: 0.14, at: 0.27 + at, long: 0.17, loud: 0.2, shape: 'square', low: 2600 }); } // the siren
    if (danger === 'bomb') { breath({ hz: 900, to: 70, long: 0.9, loud: 0.9, kind: 'lowpass', soft: 0.003 }); note({ hz: 66, to: 24, long: 0.7, loud: 0.7, shape: 'sine', soft: 0.003 }); }
  },
  'sword-warns': ({ belt }) => { for (const at of [0, 0.18, 0.36, 0.54, 0.7]) note({ hz: 1180, to: 900, at, long: 0.09, loud: 0.12, shape: 'square', low: 3000, ear: earOf(beltX(belt)) }); },
  'sword-goes': ({ belt }) => { const ear = earOf(beltX(belt)); breath({ hz: 5200, to: 500, long: 0.32, loud: 0.42, ear }); note({ hz: 900, to: 160, long: 0.24, loud: 0.14, shape: 'sawtooth', low: 2600, ear }); },
  'turn-soon': ({ belt }) => { const ear = earOf(beltX(belt)); for (let index = 0; index < 9; index += 1) { const at = 1.12 * (index / 9) ** 0.8; breath({ hz: 2400 + index * 160, long: 0.03, loud: 0.3, sharp: 6, at, ear }); note({ hz: 300 + index * 34, to: 240, at, long: 0.05, loud: 0.12, shape: 'square', low: 1800, ear }); } }, // a ratchet
  turn: ({ belt }) => { const ear = earOf(beltX(belt)); note({ hz: 160, to: 52, long: 0.22, loud: 0.42, shape: 'sine', ear }); breath({ hz: 1300, to: 380, long: 0.12, loud: 0.34, ear }); },
  'octopus-comes': ({ x }) => { const ear = earOf(x); note({ hz: 110, to: 240, long: 0.22, loud: 0.16, shape: 'sine', ear }); note({ hz: 240, to: 130, at: 0.18, long: 0.2, loud: 0.14, shape: 'sine', ear }); },
  'octopus-winds': ({ turn, x }) => { const ear = earOf(x); note({ hz: 200 + turn * 120, to: 420 + turn * 190, long: 0.16, loud: 0.26, shape: 'sine', ear }); breath({ hz: 700, to: 1700, long: 0.12, loud: 0.12, ear }); },
  'light-comes': () => { startRotor(); for (const at of [0.5, 0.62, 0.74]) note({ hz: 1560, long: 0.03, at, loud: 0.12, shape: 'square', low: 5000, ear: -0.5 }); note({ hz: 90, to: 180, at: 0.8, long: 0.3, loud: 0.4, shape: 'sawtooth', low: 1400, ear: -0.4 }); },
  'light-gone': () => stopRotor(),
  snore: () => { const saw = (hz, to, at, long, loud) => { for (const times of [1, 1.013]) note({ hz: hz * times, to: to * times, at, long, loud, shape: 'sawtooth', low: 320, soft: long * 0.4, ear: -0.3 }); }; saw(46, 66, 0, 0.8, 0.34); breath({ hz: 420, to: 760, long: 0.8, loud: 0.16, sharp: 0.8, soft: 0.4, ear: -0.3 }); breath({ hz: 900, to: 480, at: 1.05, long: 0.8, loud: 0.12, sharp: 1.6, soft: 0.1, ear: -0.3 }); note({ hz: 880, to: 560, at: 1.1, long: 0.6, loud: 0.035, shape: 'sine', soft: 0.1, ear: -0.3 }); },
  'mama-hears': ({ part }) => { for (const times of [1, 1.5]) note({ hz: 62 * times * (1 + part), to: 88 * times * (1 + part), long: 0.24, loud: 0.3 + part * 0.3, shape: 'sawtooth', low: 520 + 500 * part, soft: 0.03, ear: -0.3 }); }, // mm?
  'mama-stirs': ({ takes }) => { note({ hz: 420, to: 1900, long: 0.05, loud: 0.4, shape: 'sine', soft: 0.001, ear: -0.2 }); for (const times of [1, 1.02, 1.49]) note({ hz: 58 * times, to: 150 * times, long: takes, loud: 0.34, shape: 'sawtooth', low: 900, soft: takes * 0.7, ear: -0.2 }); hush(0.45, takes); }, // the bubble bursts, and something growls
  'mama-sees': () => { hush(0.05, 0.6); breath({ hz: 1500, to: 240, long: 0.75, loud: 0.8, sharp: 0.7, soft: 0.01 }); for (const times of [1, 1.03, 1.52]) note({ hz: 190 * times, to: 74 * times, long: 0.8, loud: 0.34, shape: 'sawtooth', low: 1500, soft: 0.01 }); note({ hz: 90, to: 34, long: 0.3, loud: 0.7, shape: 'sine' }); for (const at of [0, 0.02]) breath({ hz: 3200, to: 900, at, long: 0.05, loud: 0.5 }); },
  'mama-sleeps': () => { breath({ hz: 700, to: 260, long: 0.7, loud: 0.26, sharp: 0.7, soft: 0.12, ear: -0.3 }); note({ hz: 160, to: 78, long: 0.6, loud: 0.2, shape: 'triangle', soft: 0.08, ear: -0.3 }); },
  'chef-warns': () => { for (let index = 0; index < 14; index += 1) note({ hz: 130, to: 70, at: index * 0.088, long: 0.08, loud: 0.1 + index * 0.015, shape: 'triangle' });
    for (let index = 0; index < 6; index += 1) breath({ hz: index % 2 ? 6400 : 3000, to: index % 2 ? 3400 : 6800, at: index * 0.2, long: 0.16, loud: 0.2 + index * 0.05, sharp: 5, soft: 0.04 }); // he sharpens the knife
    note({ hz: 220, to: 620, long: 1.2, loud: 0.06, shape: 'sawtooth', low: 1500, soft: 0.2 }); },
  chop: () => { note({ hz: 130, to: 40, long: 0.24, loud: 0.7, shape: 'sine' }); breath({ hz: 4200, to: 600, long: 0.1, loud: 0.4 }); for (const hz of [1870, 2790, 3950]) note({ hz, long: 0.5, loud: 0.05, shape: 'sine' }); },
  level: ({ level, floor: where }) => { stage = level; floor = where; for (let index = 0; index < 3; index += 1) note({ hz: pitch(CLIMB[level + index * 2], 440), at: index * 0.08, long: index === 2 ? 0.4 : 0.2, loud: 0.13, shape: 'square', low: 3400 }); // in the key of the tune, a step higher each time
    note({ hz: 74, to: 168, long: 1, bend: 0.8, loud: 0.26, shape: 'sawtooth', low: 420, soft: 0.12 }); breath({ hz: 260, to: 720, long: 0.95, loud: 0.2, soft: 0.2 }); for (const [hz, loud] of [[24, 0.2], [31, 0.1]]) note({ hz: pitch(hz, 440), at: 0.98, long: 0.7, loud, shape: 'sine' }); note({ hz: 96, to: 60, at: 0.98, long: 0.12, loud: 0.3, shape: 'sine' }); }, // the lift: up it goes, and ding
  'last-rush': () => { rush = true; for (let index = 0; index < 6; index += 1) note({ hz: index % 2 ? 1568 : 1175, at: index * 0.09, long: 0.12, loud: 0.13, shape: 'square', low: 4000 }); },
  tick: ({ left }) => { note({ hz: left <= 3 ? 1760 : 1175, long: 0.12, loud: 0.34, shape: 'square', low: 4600 }); note({ hz: left <= 3 ? 880 : 588, long: 0.1, loud: 0.2, shape: 'sine' }); },
  over: ({ how }) => { stopStretch(); stopRoll(); if (how === 'time') for (let ring = 0; ring < 5; ring += 1) for (const hz of [1244, 2093, 3322]) note({ hz, at: ring * 0.09, long: ring === 4 ? 0.7 : 0.16, loud: hz > 3000 ? 0.07 : 0.17, shape: 'sine' }); }, // the bell
  photo: ({ how, record }) => {
    breath({ hz: 5200, to: 2600, long: 0.04, loud: 0.4 }); breath({ hz: 3800, to: 1500, at: 0.07, long: 0.05, loud: 0.34 });
    if (how === 'caught' && !record) [[0, 392], [0.2, 370], [0.4, 349], [0.6, 311]].forEach(([at, hz], index) => note({ hz, to: index === 3 ? hz * 0.93 : hz, at: at + 0.22, long: index === 3 ? 0.7 : 0.22, loud: 0.16, shape: 'sawtooth', low: 1300, soft: 0.03 }));
    else [0, 4, 7, 12, 7, 12, 16].forEach((step, index) => note({ hz: pitch(step, 523), at: 0.2 + index * 0.085, long: 0.24, loud: 0.13, shape: 'square', low: 3600 }));
  },
};

/** What each toy sounds like when it goes off. */
const TOY_SOUNDS = {
  ice: () => { hush(0.2, 0.5); chill(true); [36, 31, 29, 27, 24, 22, 19, 17, 15, 12].forEach((step, index) => note({ hz: pitch(step, 440), at: index * 0.045, long: 0.55 - index * 0.02, loud: 0.13, shape: 'sine', ear: index % 2 ? 0.5 : -0.5 })); breath({ hz: 9000, to: 2400, long: 0.9, loud: 0.3, kind: 'highpass', sharp: 0.6, soft: 0.04 }); note({ hz: 170, to: 42, long: 0.4, loud: 0.6, shape: 'sine' }); },
  bubble: () => { hush(0.4, 0.4); for (let index = 0; index < 8; index += 1) note({ hz: 240 + index * 90, to: 520 + index * 190, at: index * 0.06, long: 0.09, loud: 0.36, shape: 'sine', ear: index % 2 ? 0.45 : -0.45 }); note({ hz: pitch(24, 440), at: 0.48, long: 0.5, loud: 0.14, shape: 'sine' }); },
  magnet: () => { hush(0.3, 0.5); for (const hz of [92, 93.4, 184]) note({ hz, to: hz * 2.5, long: 0.75, loud: 0.17, shape: 'sawtooth', low: 1500, soft: 0.05 }); for (let index = 0; index < 6; index += 1) note({ hz: 1900, to: 700, at: 0.1 + index * 0.1, long: 0.08, loud: 0.12, shape: 'square', low: 3000, ear: index % 2 ? 0.4 : -0.4 }); note({ hz: 150, to: 52, at: 0.62, long: 0.3, loud: 0.55, shape: 'sine' }); },
  rocket: () => { hush(0.25, 0.6); breath({ hz: 300, to: 3800, long: 0.85, loud: 0.75, sharp: 0.5, soft: 0.05 }); breath({ hz: 120, to: 420, long: 0.7, loud: 0.5, kind: 'lowpass', soft: 0.02 }); note({ hz: 110, to: 660, long: 0.7, loud: 0.2, shape: 'sawtooth', low: 1800, soft: 0.04 }); note({ hz: 140, to: 40, long: 0.35, loud: 0.65, shape: 'sine' }); },
  lucky: () => { hush(0.25, 0.7); for (let index = 0; index < 14; index += 1) note({ hz: pitch([12, 16, 19, 24, 28][index % 5] + 12 * Math.floor(index / 10), 440), at: index * 0.05, long: 0.22, loud: 0.12, shape: index % 2 ? 'square' : 'triangle', low: 5600, ear: index % 2 ? 0.5 : -0.5 }); for (const [times, loud] of [[1, 0.22], [2.76, 0.1], [5.4, 0.05]]) note({ hz: pitch(24, 440) * times, at: 0.05, long: 1.1, loud, shape: 'sine' }); note({ hz: 620, to: 900, at: 0.1, long: 0.16, bend: 0.08, loud: 0.2, shape: 'sawtooth', low: 2400 }); note({ hz: 900, to: 560, at: 0.24, long: 0.3, loud: 0.2, shape: 'sawtooth', low: 2000 }); }, // it says miaow
  wasabi: () => { hush(0.15, 0.7); blaze = true; note({ hz: 480, to: 1250, long: 0.62, bend: 0.2, loud: 0.24, shape: 'sawtooth', low: 2600 }); breath({ hz: 260, to: 1500, long: 1, loud: 0.85, sharp: 0.5, soft: 0.05 }); breath({ hz: 2600, to: 6000, long: 0.8, loud: 0.3, sharp: 0.6, soft: 0.1 }); note({ hz: 120, to: 38, long: 0.6, loud: 0.7, shape: 'sine' });
    for (let index = 0; index < 12; index += 1) breath({ hz: 4200 + (index % 3) * 900, long: 0.025, loud: 0.3, at: 0.3 + index * 0.07, sharp: 7, ear: index % 2 ? 0.5 : -0.5 }); }, // and it sizzles
};

export function hear(event) {
  if (event.type === 'close') heat = event.times - 1; else if (event.type === 'cooled' || event.type === 'bite') heat = 0;
  if (air) SOUNDS[event.type]?.(event);
}

// ---- the tune: a cat on tiptoe
const BASS = [0, null, 7, null, 6, null, 5, 3, 0, null, 7, null, 10, 9, 8, 7];
const PLUCK = [null, 12, null, null, 15, null, 14, 12, null, 19, null, 18, null, 15, null, 12];
const BRIGHT = [24, null, null, 27, null, null, 26, null, 24, null, null, 19, null, 22, null, null];
const ROOTS = [0, 0, 5, 3];
/** What the horn answers at the end of every other bar: a fourth above the bass all the way down, then a third. */
const HORN = [null, [15, null, 14, 13, 12], null, [15, null, 12, 11, 10]];

function playStep(step, at) {
  const bar = Math.floor(step / 16) % ROOTS.length; const place = step % 16; const root = 110 * 2 ** (ROOTS[bar] / 12); const swing = place % 2 ? 0.018 : 0;
  const when = at - air.currentTime + swing; if (when < 0) return;
  const low = BASS[place]; if (low !== null) { note({ hz: pitch(low, root), at: when, long: 0.2, loud: 0.34, shape: 'triangle', out: music }); note({ hz: pitch(low, root / 2), at: when, long: 0.16, loud: 0.17, shape: 'sine', out: music }); note({ hz: pitch(low, root), at: when, long: 0.12, loud: 0.3, shape: 'sawtooth', low: 900, out: music }); }
  if (place === 4 || place === 12) for (const [late, loud] of [[0, 0.6], [0.011, 1.3]]) breath({ hz: 2500, to: 1700, at: when + late, long: 0.06, loud, sharp: 2.2, ear: 0.2, out: music }); // finger snaps
  const call = HORN[bar]?.[place - 11]; if (call) for (const [hz, loud] of [[1, 0.34], [1.006, 0.24]]) note({ hz: pitch(call, root * 2) * hz * 0.97, to: pitch(call, root * 2) * hz, bend: 0.04, at: when, long: place === 15 ? 0.3 : 0.15, loud, shape: 'sawtooth', low: 2100, soft: 0.012, ear: -0.3, out: music });
  if (stage >= 1) {
    const high = PLUCK[place]; if (high !== null) for (const [hz, loud, ear] of [[1, 0.3, -0.35], [1.004, 0.18, 0.35]]) note({ hz: pitch(high, root * 2) * hz, at: when, long: 0.15, loud, shape: 'triangle', ear, out: music });
    if (place === 0 || place === 10) note({ hz: 118, to: 46, at: when, long: 0.13, loud: 0.34, shape: 'sine', out: music }); // a heel on the floor
  }
  if (stage >= 2) breath({ hz: 8000, at: when, long: place % 4 === 2 ? 0.08 : 0.03, loud: place % 4 === 2 ? 0.34 : 0.2, kind: 'highpass', ear: 0.3, out: music });
  if (stage >= 3 && (place === 3 || place === 6 || place === 11)) [12, 15, 19].forEach((tone, index) => note({ hz: pitch(tone, root * 2), at: when, long: 0.1, loud: 0.15, shape: 'sawtooth', low: 2400, ear: (index - 1) * 0.5, out: music }));
  if (stage >= 3 && (place === 4 || place === 12)) breath({ hz: 1700, to: 1000, at: when, long: 0.11, loud: 0.55, sharp: 0.7, out: music }); // a brush on the snare
  if (stage >= 4) { const top = BRIGHT[place]; if (top !== null) note({ hz: pitch(top, root * 2), at: when, long: 0.18, loud: 0.17, shape: 'square', low: 3600, ear: 0.25, out: music }); }
  // every floor has a sound of its own: bubbles in the aquarium, hammers in the engine room, a gong in the vault
  if (floor === 'tank' && (place === 5 || place === 13)) for (const late of [0, 0.07]) note({ hz: 320 + late * 3000, to: 760 + late * 4200, at: when + late, long: 0.07, loud: 0.42, shape: 'sine', ear: place === 5 ? -0.5 : 0.5, out: music });
  if (floor === 'engine' && (place === 0 || place === 8 || place === 14)) for (const [hz, loud] of [[834, 0.2], [1391, 0.15], [2207, 0.1]]) note({ hz, at: when, long: 0.16, loud, shape: 'square', low: 5000, soft: 0.001, ear: place === 8 ? 0.5 : -0.5, out: music });
  if (floor === 'kitchen' && (place === 2 || place === 7 || place === 10)) { for (const [hz, loud] of [[1180, 0.2], [2370, 0.16], [3490, 0.1]]) note({ hz: hz * (place === 7 ? 1.19 : 1), at: when, long: 0.26, loud, shape: 'triangle', soft: 0.001, ear: place === 7 ? -0.5 : 0.5, out: music }); if (place === 10) breath({ hz: 7200, to: 4200, at: when, long: 0.5, loud: 0.3, sharp: 0.7, ear: -0.4, out: music }); } // lids and hot oil
  if (floor === 'roof' && (place === 0 || place === 6 || place === 12)) { const high = [24, 31, 27][place / 6]; for (const [late, loud] of [[0, 0.26], [0.19, 0.13], [0.38, 0.06]]) note({ hz: pitch(high, root), at: when + late, long: 0.3, loud, shape: 'sine', ear: late ? 0.5 : -0.4, out: music }); if (place === 12) breath({ hz: 5200, to: 6400, at: when, long: 0.6, loud: 0.14, sharp: 0.5, soft: 0.2, out: music }); } // rain drops on glass
  if (floor === 'bedroom' && place % 2 === 0) { const tune = [[24, null, 19, null, 27, null, 24, null], [22, null, 19, null, 26, null, null, 19]][bar % 2][place / 2]; if (tune !== null) for (const [times, loud, long] of [[1, 0.3, 0.5], [2.01, 0.1, 0.24], [5.4, 0.05, 0.06]]) note({ hz: pitch(tune, root) * times, at: when, long, loud, shape: 'sine', soft: 0.001, ear: 0.35, out: music }); } // a music box beside the bed
  if (floor === 'vault' && bar % 2 === 0 && place === 0) for (const [times, loud] of [[1, 0.5], [2.01, 0.3], [2.74, 0.2], [4.1, 0.1]]) note({ hz: 98 * lift() * times, at: when, long: 1.7, loud, shape: 'sine', out: music });
  const warm = blaze ? Math.max(3, heat) : heat;
  if (warm >= 1) { // the paw is on fire, and somebody claps along
    if (place % 4 === 2) breath({ hz: 6800, to: 5200, at: when, long: 0.08, loud: 0.3 + 0.06 * warm, kind: 'highpass', ear: -0.3, out: music });
    if (warm >= 2 && (place === 4 || place === 12 || warm >= 4 && place === 14)) for (const late of [0, 0.013, 0.027]) breath({ hz: 1500, to: 1100, at: when + late, long: late ? 0.1 : 0.02, loud: 0.9, sharp: 1.6, ear: 0.15, out: music });
  }
  if (rush || stage >= 4 && place % 8 === 0) { if (place % 4 === 0) { note({ hz: 150, to: 44, at: when, long: 0.18, loud: 0.62, shape: 'sine', out: music }); } if (rush && place % 8 === 4) breath({ hz: 1900, to: 900, at: when, long: 0.13, loud: 1.2, sharp: 0.7, out: music }); if (rush) breath({ hz: 9000, at: when, long: 0.03, loud: 0.28, kind: 'highpass', ear: 0.3, out: music }); }
}

export function pump(ahead = 0.16) {
  if (!playing || !air) return;
  const pace = 60 / ((rush ? 156 : 116 + stage * 8) * 4);
  if (nextAt < air.currentTime) nextAt = air.currentTime + 0.05;
  while (nextAt < air.currentTime + ahead) { playStep(beat, nextAt); beat += 1; nextAt += pace; }
}

/** 'on', 'off', or 'later': the bass and the snapping fingers alone, softly, once the photograph has been taken. */
export function playMusic(how, fresh = false) {
  if (!air) return;
  if (how === 'off') { playing = false; window.clearInterval(timer); stopStretch(); stopRoll(); return; }
  if (fresh || how === 'later') { beat = 0; stage = 0; floor = 'bar'; rush = false; heat = 0; blaze = false; chill(false); }
  music.gain.cancelScheduledValues(air.currentTime); music.gain.setTargetAtTime(how === 'later' ? BAND * 0.6 : BAND, air.currentTime, 0.02);
  playing = true; nextAt = air.currentTime + (how === 'later' ? 1.9 : 0.04); window.clearInterval(timer); timer = window.setInterval(() => pump(), 40); pump();
}
