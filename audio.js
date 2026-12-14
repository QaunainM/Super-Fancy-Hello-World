// A generative soundtrack for the page — three tracks, synthesised live with
// Web Audio. No audio files and nothing to license.
//
// HOW TO EDIT
//   • A TRACK is one object in the `TRACKS` array: give it a name, a chord
//     list (MIDI note numbers), how long each chord holds (chordMs), a
//     lowpass (filterHz) and slow wobble (lfoHz), and how often the little
//     bell notes ring (bellGapMs) and how high (bellOctaves). Append one and
//     it joins the ⏮/⏭ loop automatically.
//   • Overall loudness is the 0.16 master gain in startSound(); pad voice
//     levels are in playChord(), bells in pluck().
//
// Sound is on by default (a stored "off" is respected), but browsers block
// un-gestured audio, so playback begins on the first real pointer or key
// event. Tracks advance on every full pass of languages, and a manually
// chosen track is remembered.

const soundButton = document.getElementById("music-toggle");
const trackNext = document.getElementById("track-next");
const trackPrev = document.getElementById("track-prev");
const SOUND_KEY = "hello-sound";
const TRACK_KEY = "hello-track";

const TRACKS = [
  {
    name: "Press",
    chordMs: 10000,
    filterHz: 1500,
    lfoHz: 0.045,
    bellGapMs: [1400, 2600],
    bellOctaves: [2, 3],
    chords: [
      [50, 57, 62, 66], // D3 A3 D4 F#4
      [47, 54, 57, 61], // B2 F#3 A3 C#4
      [43, 50, 54, 59], // G2 D3 F#3 B3
      [45, 52, 55, 62], // A2 E3 G3 D4
    ],
  },
  {
    name: "Still",
    chordMs: 14000,
    filterHz: 900,
    lfoHz: 0.03,
    bellGapMs: [3000, 5200],
    bellOctaves: [2],
    chords: [
      [45, 52, 57, 60], // A2 E3 A3 C4
      [41, 48, 53, 57], // F2 C3 F3 A3
      [43, 50, 55, 59], // G2 D3 G3 B3
      [40, 47, 52, 55], // E2 B2 E3 G3
    ],
  },
  {
    name: "Carousel",
    chordMs: 7000,
    filterHz: 2200,
    lfoHz: 0.08,
    bellGapMs: [800, 1500],
    bellOctaves: [2, 3, 4],
    chords: [
      [48, 55, 60, 64], // C3 G3 C4 E4
      [53, 60, 65, 69], // F3 C4 F4 A4
      [45, 52, 57, 60], // A2 E3 A3 C4
      [43, 50, 55, 59], // G2 D3 G3 B3
    ],
  },
];

let trackIndex = 0;
try {
  const stored = parseInt(localStorage.getItem(TRACK_KEY) || "", 10);
  if (Number.isInteger(stored) && stored >= 0 && stored < TRACKS.length) {
    trackIndex = stored;
  }
} catch (e) { /* storage unavailable */ }

let wanted = true;
try {
  const saved = localStorage.getItem(SOUND_KEY);
  if (saved !== null) wanted = saved === "on";
} catch (e) { /* storage unavailable */ }

let audio = null;
let voices = [];
let loopTimer = 0;
let bellTimer = 0;
let scheduling = false;
let gestureHandler = null;

function track() {
  return TRACKS[trackIndex];
}

function midiToHz(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

function updateUI() {
  soundButton.textContent = wanted ? "Sound on" : "Sound off";
  soundButton.setAttribute("aria-pressed", String(wanted));
  trackNext.setAttribute(
    "aria-label",
    `Next music track (currently ${track().name})`
  );
  trackNext.setAttribute("title", `Next music track — ${track().name}`);
  trackPrev.setAttribute(
    "aria-label",
    `Previous music track (currently ${track().name})`
  );
  trackPrev.setAttribute("title", `Previous music track — ${track().name}`);
}

function persist() {
  try {
    localStorage.setItem(SOUND_KEY, wanted ? "on" : "off");
  } catch (e) { /* storage unavailable */ }
}

function ensureEngine() {
  if (audio) return audio;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;

  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = track().filterHz;
  filter.Q.value = 0.3;
  master.connect(filter);
  filter.connect(ctx.destination);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = track().lfoHz;
  lfoGain.gain.value = 320;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();

  audio = { ctx, master, filter, lfo, chordIndex: 0 };
  return audio;
}

function playChord() {
  const { ctx, master } = audio;
  const { chords, chordMs } = track();
  const chord = chords[audio.chordIndex % chords.length];
  audio.chordIndex++;
  const start = ctx.currentTime;
  const stopAt = start + chordMs / 1000 + 7;

  chord.forEach((note, i) => {
    const hz = midiToHz(note);
    const osc = ctx.createOscillator();
    const body = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    body.type = "triangle";
    osc.frequency.value = hz;
    body.frequency.value = hz;
    body.detune.value = 3 + i * 2;

    gain.gain.setValueAtTime(0, start);
    gain.gain.setTargetAtTime(0.05, start, 0.8);
    gain.gain.setTargetAtTime(0, start + chordMs / 1000, 1.2);

    osc.connect(gain);
    body.connect(gain);
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = (i - 1.5) * 0.3;
      gain.connect(pan);
      pan.connect(master);
    } else {
      gain.connect(master);
    }

    osc.start(start);
    body.start(start);
    osc.stop(stopAt);
    body.stop(stopAt);
    voices.push(osc, body);
  });

  if (voices.length > 64) voices = voices.slice(-32);
}

function scheduleLoop() {
  playChord();
  loopTimer = window.setTimeout(scheduleLoop, track().chordMs);
}

function pluck(note, when) {
  const ctx = audio.ctx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = midiToHz(note);
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(0.035, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.6);
  osc.connect(gain);
  if (ctx.createStereoPanner) {
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 0.8 - 0.4;
    gain.connect(pan);
    pan.connect(audio.master);
  } else {
    gain.connect(audio.master);
  }
  osc.start(when);
  osc.stop(when + 1.7);
  voices.push(osc);
}

function scheduleBells() {
  const { chords, bellGapMs, bellOctaves } = track();
  const chord = chords[(audio.chordIndex - 1 + chords.length) % chords.length];
  const base = chord[Math.floor(Math.random() * chord.length)];
  const octave = bellOctaves[Math.floor(Math.random() * bellOctaves.length)];
  pluck(base + 12 * octave, audio.ctx.currentTime + 0.05);
  const [min, max] = bellGapMs;
  bellTimer = window.setTimeout(scheduleBells, min + Math.random() * (max - min));
}

// Print-shop foley, synthesised: a platen thunk on each strike, a paper
// rustle on a proof change, and a small tick when the pointer crosses a control.

let noiseBuf = null;

function ensureNoise(ctx) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

function playThunk() {
  if (!scheduling || !audio) return;
  const ctx = audio.ctx;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const og = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(46, now + 0.16);
  og.gain.setValueAtTime(0.0001, now);
  og.gain.exponentialRampToValueAtTime(0.16, now + 0.008);
  og.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  osc.connect(og);
  og.connect(audio.master);
  osc.start(now);
  osc.stop(now + 0.25);

  const src = ctx.createBufferSource();
  src.buffer = ensureNoise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 900;
  f.Q.value = 0.8;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.06, now);
  ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
  src.connect(f);
  f.connect(ng);
  ng.connect(audio.master);
  src.start(now);
  src.stop(now + 0.08);
}

function playRustle() {
  if (!scheduling || !audio) return;
  const ctx = audio.ctx;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = ensureNoise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.setValueAtTime(1800, now);
  f.frequency.exponentialRampToValueAtTime(4200, now + 0.2);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.035, now + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  src.connect(f);
  f.connect(g);
  g.connect(audio.master);
  src.start(now);
  src.stop(now + 0.3);
}

function playTick() {
  if (!scheduling || !audio) return;
  const ctx = audio.ctx;
  const now = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = 1500 + Math.random() * 400;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.018, now + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  o.connect(g);
  g.connect(audio.master);
  o.start(now);
  o.stop(now + 0.06);
}

document.addEventListener("sheet:render", () => playThunk());
document.addEventListener("sheet:theme", () => playRustle());
document.addEventListener(
  "pointerover",
  (e) => {
    if (e.target instanceof Element && e.target.closest("a, button, .track-toggle")) {
      playTick();
    }
  },
  { passive: true }
);

function removeGestureStart() {
  if (!gestureHandler) return;
  window.removeEventListener("pointerdown", gestureHandler);
  window.removeEventListener("keydown", gestureHandler);
  gestureHandler = null;
}

function startSound() {
  const engine = ensureEngine();
  if (!engine) return false;
  removeGestureStart();

  engine.ctx.resume();
  wanted = true;
  persist();
  updateUI();

  if (!scheduling) {
    scheduling = true;
    scheduleLoop();
    scheduleBells();
  }
  const now = engine.ctx.currentTime;
  engine.master.gain.cancelScheduledValues(now);
  engine.master.gain.setTargetAtTime(0.16, now, 0.5);
  return true;
}

function stopSound() {
  removeGestureStart();
  wanted = false;
  persist();
  updateUI();
  if (!audio) return;

  const { ctx, master } = audio;
  scheduling = false;
  window.clearTimeout(loopTimer);
  loopTimer = 0;
  window.clearTimeout(bellTimer);
  bellTimer = 0;

  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(0, now, 0.25);
  voices.forEach((v) => {
    try {
      v.stop(now + 1.2);
    } catch (e) { /* already stopped */ }
  });
  voices = [];
  window.setTimeout(() => {
    if (!scheduling && audio) audio.ctx.suspend();
  }, 1400);
}

function changeTrack(step, persistChoice = true) {
  trackIndex = (trackIndex + step + TRACKS.length) % TRACKS.length;
  if (persistChoice) {
    try {
      localStorage.setItem(TRACK_KEY, String(trackIndex));
    } catch (e) { /* storage unavailable */ }
  }
  updateUI();
  if (!audio) return;

  const now = audio.ctx.currentTime;
  audio.filter.frequency.setTargetAtTime(track().filterHz, now, 0.2);
  audio.lfo.frequency.setTargetAtTime(track().lfoHz, now, 0.2);

  if (scheduling) {
    window.clearTimeout(loopTimer);
    loopTimer = 0;
    window.clearTimeout(bellTimer);
    bellTimer = 0;
    voices.forEach((v) => {
      try {
        v.stop();
      } catch (e) { /* already stopped */ }
    });
    voices = [];
    audio.chordIndex = 0;
    scheduleLoop();
    scheduleBells();
  }
}

soundButton.addEventListener("click", () => {
  if (wanted) stopSound();
  else startSound();
});

trackNext.addEventListener("click", () => changeTrack(1));
trackPrev.addEventListener("click", () => changeTrack(-1));

// Each full pass of languages changes the proof; the soundtrack moves on
// with it, without overwriting the visitor's manual choice.
document.addEventListener("sheet:pass", () => changeTrack(1, false));

if (wanted) {
  // Remembered preference: show it, and begin on the first real gesture.
  updateUI();
  gestureHandler = (e) => {
    if (
      soundButton.contains(e.target) ||
      trackNext.contains(e.target) ||
      trackPrev.contains(e.target)
    ) {
      return;
    }
    startSound();
  };
  window.addEventListener("pointerdown", gestureHandler, { passive: true });
  window.addEventListener("keydown", gestureHandler);
} else {
  updateUI();
}

// Read-only hook for debugging and automated checks.
window.sheetSound = {
  get on() {
    return scheduling;
  },
  get contextState() {
    return audio ? audio.ctx.state : "idle";
  },
  get track() {
    return track().name;
  },
};
