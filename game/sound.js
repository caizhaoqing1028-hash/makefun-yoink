// Every sound is made here, from oscillators and noise: no sound files. The tune gains a player with each speed, and
// the drums come in for the last ten seconds. M turns it all off.
let air = null; let master = null; let music = null; let hiss = null; let muted = false;
let beat = 0; let nextAt = 0; let playing = false; let timer = 0; let stage = 0; let rush = false; let heat = 0;
let stretch = null; let roll = null;
const LOUD = 1.25;
const BAND = 0.19; // the band plays under everything that matters

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : LOUD, air.currentTime, 0.02); }

/** Opening the loudspeaker takes a quarter of a second, so it is done while the pictures load, not at the first key. */
export function openSound() {
  const Air = window.AudioContext ?? window.webkitAudioContext;
  if (air || !Air) return;
  try { air = new Air(); } catch { return; }
  const squeeze = air.createDynamicsCompressor(); squeeze.threshold.value = -9; squeeze.knee.value = 8; squeeze.ratio.value = 8; squeeze.attack.value = 0.002; squeeze.release.value = 0.12;
  const round = air.createWaveShaper(); round.curve = Float32Array.from({ length: 1025 }, (_, index) => { const x = index / 512 - 1; const far = Math.abs(x); return Math.sign(x) * (far < 0.7 ? far : 0.7 + 0.28 * Math.tanh((far - 0.7) / 0.28)); }); squeeze.connect(round); round.connect(air.destination); // a peak is bent, never cut off
  master = air.createGain(); master.gain.value = muted ? 0 : LOUD; master.connect(squeeze);
  music = air.createGain(); music.gain.value = BAND; music.connect(master);
  hiss = air.createBuffer(1, air.sampleRate, air.sampleRate); const data = hiss.getChannelData(0); let seed = 1;
  for (let index = 0; index < data.length; index += 1) { seed = (seed * 16807) % 2147483647; data[index] = (seed / 1073741823.5) - 1; }
}
/** The band holds its breath for a moment, so that the hit is heard. */
function hush(depth, seconds) { const { gain } = music; const now = air.currentTime; gain.cancelScheduledValues(now); gain.setTargetAtTime(BAND * depth, now, 0.012); gain.setTargetAtTime(BAND, now + seconds, 0.12); }
/** A page may only make a sound once a key has been pressed. */
export function wakeSound() { openSound(); if (air && air.state === 'suspended') air.resume(); }

/** Up fast, a moment at the top, then away. */
function swell(gain, loud, start, soft, long) {
  gain.setValueAtTime(0, start); gain.linearRampToValueAtTime(loud, start + soft); gain.setValueAtTime(loud, start + soft + Math.min(0.03, long * 0.2));
  gain.exponentialRampToValueAtTime(loud * 0.012, start + long); gain.linearRampToValueAtTime(0, start + long + 0.015);
}

/** One note. `to` slides the pitch; `shape` is the wave. */
function note({ hz, to = hz, at = 0, long = 0.12, loud = 0.2, shape = 'triangle', soft = 0.004, out = master, low = 0, bend = long }) {
  const start = air.currentTime + at; const voice = air.createOscillator(); const level = air.createGain();
  voice.type = shape; voice.frequency.setValueAtTime(hz, start); if (to !== hz) voice.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + bend);
  swell(level.gain, loud, start, soft, long);
  let last = level; if (low) { const filter = air.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = low; level.connect(filter); last = filter; }
  voice.connect(level); last.connect(out); voice.start(start); voice.stop(start + long + 0.03);
}
/** A breath of noise through a filter that slides from `hz` to `to`. */
function breath({ hz = 2000, to = hz, at = 0, long = 0.15, loud = 0.2, kind = 'bandpass', sharp = 1.2, out = master, soft = 0.003 }) {
  const start = air.currentTime + at; const source = air.createBufferSource(); const filter = air.createBiquadFilter(); const level = air.createGain();
  source.buffer = hiss; source.loop = true; filter.type = kind; filter.Q.value = sharp; filter.frequency.setValueAtTime(hz, start); filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), start + long);
  swell(level.gain, loud, start, soft, long);
  source.connect(filter); filter.connect(level); level.connect(out); source.start(start, (start * 7.3) % 0.8); source.stop(start + long + 0.03);
}
const pitch = (steps, from = 220) => from * 2 ** (steps / 12);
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
function stopRoll() { if (!roll) return; roll.level.gain.cancelScheduledValues(air.currentTime); roll.level.gain.setTargetAtTime(0.0001, air.currentTime, 0.02); roll = null; }

/** A voice from deep inside a full cat. */
function burp(count) {
  const now = air.currentTime; const long = Math.min(0.75, 0.32 + count * 0.022); const voice = air.createOscillator(); const flap = air.createOscillator(); const depth = air.createGain(); const throat = air.createBiquadFilter(); const level = air.createGain();
  voice.type = 'sawtooth'; voice.frequency.setValueAtTime(84, now); voice.frequency.linearRampToValueAtTime(122, now + long * 0.35); voice.frequency.linearRampToValueAtTime(58, now + long);
  flap.type = 'square'; flap.frequency.setValueAtTime(34, now); flap.frequency.linearRampToValueAtTime(19, now + long); depth.gain.value = 21; flap.connect(depth); depth.connect(voice.frequency);
  throat.type = 'bandpass'; throat.Q.value = 2.4; throat.frequency.setValueAtTime(320, now); throat.frequency.linearRampToValueAtTime(760, now + long * 0.45); throat.frequency.linearRampToValueAtTime(260, now + long);
  swell(level.gain, 0.95, now, 0.03, long); voice.connect(throat); throat.connect(level); level.connect(master); voice.start(now); flap.start(now); voice.stop(now + long + 0.05); flap.stop(now + long + 0.05);
}

const SOUNDS = {
  'first-yoink': () => { breath({ hz: 600, to: 5200, long: 0.2, loud: 0.3 }); note({ hz: 240, to: 1100, long: 0.2, loud: 0.22, shape: 'sawtooth', low: 2600 }); note({ hz: 120, to: 60, at: 0.17, long: 0.12, loud: 0.5, shape: 'sine' }); SOUNDS.eat({ count: 4 }, 0.24); for (let index = 0; index < 5; index += 1) note({ hz: 190 - index * 14, to: 90, at: 0.34 + index * 0.06, long: 0.1, loud: 0.22, shape: 'sine' }); },
  reach: () => startStretch(),
  'let-go': ({ count }) => { stopStretch(); breath({ hz: 700, to: 4800, long: 0.17, loud: 0.42 + Math.min(0.3, count * 0.04) }); note({ hz: 260, to: 900 + count * 60, long: 0.16, loud: 0.24, shape: 'sawtooth', low: 2600 }); },
  stick: ({ count, kind }) => { const step = CLIMB[Math.min(CLIMB.length - 1, count - 1)]; note({ hz: pitch(step, 440), long: 0.2, loud: 0.3 }); note({ hz: pitch(step, 880), long: 0.12, loud: 0.12, shape: 'sine' }); breath({ hz: 1400, to: 500, long: 0.05, loud: 0.14 }); if (kind === 'life') for (const [index, steps] of [0, 7, 12].entries()) note({ hz: pitch(steps, 587), at: index * 0.06, long: 0.34, loud: 0.16, shape: 'sine' }); if (kind === 'gold') for (let index = 0; index < 4; index += 1) note({ hz: pitch([12, 16, 19, 24][index], 660), at: index * 0.045, long: 0.2, loud: 0.1, shape: 'sine' }); },
  eat: ({ count, close, gold }, at = 0) => {
    breath({ hz: 900, to: 240, at, long: 0.07, loud: 0.34 }); note({ hz: 170, to: 70, at, long: 0.1, loud: 0.42, shape: 'sine' }); breath({ hz: 1100, to: 300, at: at + 0.09, long: 0.06, loud: 0.22 });
    const coins = Math.min(9, 1 + count); for (let index = 0; index < coins; index += 1) note({ hz: pitch(CLIMB[Math.min(CLIMB.length - 1, index + (gold ? 3 : 0))], 660), at: at + 0.06 + index * 0.042, long: 0.18, loud: 0.13, shape: index % 2 ? 'triangle' : 'square', low: 4200 });
    if (close) for (const step of [0, 4, 7, 12]) note({ hz: pitch(step, 880), at: at + 0.1, long: 0.4, loud: 0.08, shape: 'sine' });
  },
  near: ({ soon }) => { const close = 1 - soon; note({ hz: 1500 + 900 * close, to: 700, long: 0.045, loud: 0.1 + 0.2 * close, shape: 'square', low: 3600, soft: 0.001 }); breath({ hz: 4600, long: 0.035, loud: 0.12 + 0.24 * close, sharp: 1.4 }); },
  'gold-row': ({ lands }) => { hush(0.3, lands); for (let index = 0; index < 4; index += 1) for (const [times, loud] of [[1, 0.2], [2.76, 0.05]]) note({ hz: pitch([0, 4, 7, 12][index], 880) * times, at: index * 0.1, long: 0.5, loud, shape: 'sine' }); startRoll(lands); },
  jackpot: () => {
    hush(0.2, 0.5); breath({ hz: 7000, to: 3000, long: 0.8, loud: 0.3, kind: 'highpass', sharp: 0.5 }); note({ hz: 140, to: 48, long: 0.3, loud: 0.7, shape: 'sine' });
    for (const step of [0, 4, 7, 12]) note({ hz: pitch(step, 440), long: 0.55, loud: 0.1, shape: 'sawtooth', low: 2600 });
    for (let index = 0; index < 11; index += 1) note({ hz: pitch([12, 16, 19, 24][index % 4] + 12 * Math.floor(index / 8), 440), at: 0.06 + index * 0.05, long: 0.14, loud: 0.12, shape: 'square', low: 5200 });
  },
  life: () => { [0, 4, 7, 12, 16].forEach((step, index) => { note({ hz: pitch(step, 587), at: 0.05 + index * 0.07, long: index === 4 ? 0.6 : 0.2, loud: 0.2, shape: 'triangle' }); note({ hz: pitch(step + 12, 587), at: 0.05 + index * 0.07, long: index === 4 ? 0.5 : 0.14, loud: 0.06, shape: 'sine' }); }); },
  cooled: () => { breath({ hz: 1500, to: 260, long: 0.3, loud: 0.12 }); },
  burp: ({ count }) => burp(count),
  plate: ({ record }) => { (record ? [0, 7, 12, 16, 19, 24] : [7, 12, 19]).forEach((step, index, all) => note({ hz: pitch(step, 440), at: index * 0.075, long: index === all.length - 1 ? 0.45 : 0.14, loud: 0.17, shape: 'triangle' })); },
  empty: () => { stopStretch(); note({ hz: 220, to: 150, long: 0.12, loud: 0.1 }); },
  miss: ({ danger }) => { if (danger === 'snapper') { breath({ hz: 2600, to: 700, long: 0.06, loud: 0.4 }); note({ hz: 420, to: 150, long: 0.07, loud: 0.22, shape: 'square', low: 1800 }); } },
  close: ({ times = 2 }) => { const up = 2 ** (CLIMB[times - 2] / 12); hush(0.15, 0.32); note({ hz: 1320 * up, to: 2640 * up, long: 0.35, loud: 0.24, shape: 'sine' }); note({ hz: 660 * up, to: 1320 * up, long: 0.35, loud: 0.14 }); breath({ hz: 6000, to: 900, long: 0.4, loud: 0.3, soft: 0.02 });
    for (let index = 0; index < times - 2; index += 1) note({ hz: pitch(CLIMB[times - 2 + index], 1320), at: 0.1 + index * 0.05, long: 0.22, loud: 0.12, shape: 'square', low: 5000 }); // hotter and hotter
    note({ hz: 90, to: 50, long: 0.3, loud: 0.4, shape: 'sine' }); },
  bite: ({ danger }) => {
    stopStretch(); hush(0, 0.62); breath({ hz: 3000, to: 200, long: 0.16, loud: 0.6 }); note({ hz: 150, to: 38, long: 0.3, loud: 0.8, shape: 'sine' }); note({ hz: 90, to: 45, long: 0.25, loud: 0.3, shape: 'square', low: 700 });
    // the cat has something to say about it
    note({ hz: 520, to: 980, at: 0.12, long: 0.2, bend: 0.12, loud: 0.2, shape: 'sawtooth', low: 2200 }); note({ hz: 980, to: 340, at: 0.29, long: 0.42, loud: 0.22, shape: 'sawtooth', low: 1700 });
    if (danger === 'chef') note({ hz: 2100, to: 1900, long: 0.7, loud: 0.12, shape: 'sine' });
  },
  'sword-warns': () => { for (const at of [0, 0.18, 0.36, 0.54, 0.7]) note({ hz: 1180, to: 900, at, long: 0.09, loud: 0.12, shape: 'square', low: 3000 }); },
  'sword-goes': () => { breath({ hz: 5200, to: 500, long: 0.32, loud: 0.42 }); note({ hz: 900, to: 160, long: 0.24, loud: 0.14, shape: 'sawtooth', low: 2600 }); },
  'octopus-comes': () => { note({ hz: 110, to: 240, long: 0.22, loud: 0.16, shape: 'sine' }); note({ hz: 240, to: 130, at: 0.18, long: 0.2, loud: 0.14, shape: 'sine' }); },
  'octopus-winds': ({ turn }) => { note({ hz: 200 + turn * 120, to: 420 + turn * 190, long: 0.16, loud: 0.26, shape: 'sine' }); breath({ hz: 700, to: 1700, long: 0.12, loud: 0.12 }); },
  'chef-warns': () => { for (let index = 0; index < 14; index += 1) note({ hz: 130, to: 70, at: index * 0.088, long: 0.08, loud: 0.1 + index * 0.015, shape: 'triangle' });
    for (let index = 0; index < 6; index += 1) breath({ hz: index % 2 ? 6400 : 3000, to: index % 2 ? 3400 : 6800, at: index * 0.2, long: 0.16, loud: 0.2 + index * 0.05, sharp: 5, soft: 0.04 }); // he sharpens the knife
    note({ hz: 220, to: 620, long: 1.2, loud: 0.06, shape: 'sawtooth', low: 1500, soft: 0.2 }); },
  chop: () => { note({ hz: 130, to: 40, long: 0.24, loud: 0.7, shape: 'sine' }); breath({ hz: 4200, to: 600, long: 0.1, loud: 0.4 }); for (const hz of [1870, 2790, 3950]) note({ hz, long: 0.5, loud: 0.05, shape: 'sine' }); },
  speed: ({ speed }) => { stage = speed; for (let index = 0; index < 3; index += 1) note({ hz: pitch(CLIMB[speed + index * 2], 440), at: index * 0.08, long: index === 2 ? 0.4 : 0.2, loud: 0.13, shape: 'square', low: 3400 }); }, // in the key of the tune, a step higher each time
  'last-rush': () => { rush = true; for (let index = 0; index < 6; index += 1) note({ hz: index % 2 ? 1568 : 1175, at: index * 0.09, long: 0.12, loud: 0.13, shape: 'square', low: 4000 }); },
  tick: ({ left }) => { note({ hz: left <= 3 ? 1760 : 1175, long: 0.12, loud: 0.34, shape: 'square', low: 4600 }); note({ hz: left <= 3 ? 880 : 588, long: 0.1, loud: 0.2, shape: 'sine' }); },
  over: ({ how }) => { stopStretch(); stopRoll(); if (how === 'time') for (let ring = 0; ring < 5; ring += 1) for (const hz of [1244, 2093, 3322]) note({ hz, at: ring * 0.09, long: ring === 4 ? 0.7 : 0.16, loud: hz > 3000 ? 0.07 : 0.17, shape: 'sine' }); }, // the bell
  photo: ({ how, record }) => {
    breath({ hz: 5200, to: 2600, long: 0.04, loud: 0.4 }); breath({ hz: 3800, to: 1500, at: 0.07, long: 0.05, loud: 0.34 });
    if (how === 'caught' && !record) [[0, 392], [0.2, 370], [0.4, 349], [0.6, 311]].forEach(([at, hz], index) => note({ hz, to: index === 3 ? hz * 0.93 : hz, at: at + 0.22, long: index === 3 ? 0.7 : 0.22, loud: 0.16, shape: 'sawtooth', low: 1300, soft: 0.03 }));
    else [0, 4, 7, 12, 7, 12, 16].forEach((step, index) => note({ hz: pitch(step, 523), at: 0.2 + index * 0.085, long: 0.24, loud: 0.13, shape: 'square', low: 3600 }));
  },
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

function playStep(step, at) {
  const bar = Math.floor(step / 16) % ROOTS.length; const place = step % 16; const root = 110 * 2 ** (ROOTS[bar] / 12); const swing = place % 2 ? 0.018 : 0;
  const when = at - air.currentTime + swing; if (when < 0) return;
  const low = BASS[place]; if (low !== null) { note({ hz: pitch(low, root), at: when, long: 0.2, loud: 0.36, shape: 'triangle', out: music }); note({ hz: pitch(low, root / 2), at: when, long: 0.16, loud: 0.3, shape: 'sine', out: music }); }
  if (place === 4 || place === 12) { breath({ hz: 2600, to: 1800, at: when, long: 0.05, loud: 0.3, out: music }); } // finger snaps
  if (stage >= 1) { const high = PLUCK[place]; if (high !== null) note({ hz: pitch(high, root * 2), at: when, long: 0.13, loud: 0.13, shape: 'triangle', out: music }); }
  if (stage >= 2) breath({ hz: 8000, at: when, long: place % 4 === 2 ? 0.07 : 0.025, loud: place % 4 === 2 ? 0.12 : 0.07, kind: 'highpass', out: music });
  if (stage >= 3 && (place === 3 || place === 6 || place === 11)) for (const step_ of [12, 15, 19]) note({ hz: pitch(step_, root * 2), at: when, long: 0.09, loud: 0.05, shape: 'sawtooth', low: 1900, out: music });
  if (stage >= 4) { const top = BRIGHT[place]; if (top !== null) note({ hz: pitch(top, root * 2), at: when, long: 0.18, loud: 0.07, shape: 'square', low: 3200, out: music }); }
  if (heat >= 1) { // the paw is on fire, and somebody claps along
    if (place % 4 === 2) breath({ hz: 6800, to: 5200, at: when, long: 0.08, loud: 0.12 + 0.03 * heat, kind: 'highpass', out: music });
    if (heat >= 2 && (place === 4 || place === 12 || heat >= 4 && place === 14)) for (const late of [0, 0.013, 0.027]) breath({ hz: 1500, to: 1100, at: when + late, long: late ? 0.09 : 0.02, loud: 0.34, sharp: 1.6, out: music });
  }
  if (rush || stage >= 4 && place % 8 === 0) { if (place % 4 === 0) { note({ hz: 150, to: 44, at: when, long: 0.18, loud: 0.62, shape: 'sine', out: music }); } if (rush && place % 8 === 4) breath({ hz: 1900, to: 900, at: when, long: 0.12, loud: 0.42, out: music }); if (rush) breath({ hz: 9000, at: when, long: 0.03, loud: 0.1, kind: 'highpass', out: music }); }
}

export function pump(ahead = 0.16) {
  if (!playing || !air) return;
  const pace = 60 / ((rush ? 156 : 116 + stage * 8) * 4);
  if (nextAt < air.currentTime) nextAt = air.currentTime + 0.05;
  while (nextAt < air.currentTime + ahead) { playStep(beat, nextAt); beat += 1; nextAt += pace; }
}

export function playMusic(how, fresh = false) {
  if (!air) return;
  if (how === 'off') { playing = false; window.clearInterval(timer); stopStretch(); stopRoll(); return; }
  if (fresh) { beat = 0; stage = 0; rush = false; heat = 0; }
  playing = true; nextAt = air.currentTime + 0.04; window.clearInterval(timer); timer = window.setInterval(() => pump(), 40); pump();
}
