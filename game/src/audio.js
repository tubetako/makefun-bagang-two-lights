// Tiny WebAudio synth: cast whoosh, plop, bite tick, reel clicks, catch chime.
// No audio files, no network. Starts on first user gesture.

let audioCtx = null;
let muted = false;

function setMuted(v) { muted = v; }
function isMuted() { return muted; }

function ensure() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start(); o.stop(ac.currentTime + dur);
}

function noise(dur, gain, filterFreq) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ac.destination);
  src.start();
}

const sfx = {
  cast() { noise(0.35, 0.12, 1800); },
  plop() { tone(320, 0.18, 'sine', 0.18, 90); noise(0.12, 0.08, 900); },
  nibble() { tone(880, 0.06, 'triangle', 0.06); },
  bite() { tone(1320, 0.12, 'square', 0.08); setTimeout(() => tone(1760, 0.14, 'square', 0.08), 90); },
  hook() { noise(0.2, 0.16, 2400); tone(520, 0.15, 'triangle', 0.12, 780); },
  reel() { tone(1900, 0.03, 'square', 0.025); },
  splash() { noise(0.4, 0.18, 700); },
  snap() { noise(0.08, 0.25, 4000); tone(220, 0.3, 'sawtooth', 0.1, 70); },
  caught() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 110)); },
  coin() { tone(1568, 0.09, 'square', 0.07); setTimeout(() => tone(2093, 0.16, 'square', 0.07), 70); },
  buy() { tone(784, 0.1, 'triangle', 0.1); setTimeout(() => tone(1175, 0.18, 'triangle', 0.1), 80); },
};
