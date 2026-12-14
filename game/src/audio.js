// Tiny WebAudio synth: every sound is generated, nothing is loaded, M mutes.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

function unlockAudio() {
  const c = ensureCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

function setMuted(value) {
  muted = value;
}

function isMuted() {
  return muted;
}

function tone(freq, dur, { type = 'sine', gain = 0.14, slideTo = null, delay = 0 } = {}) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.16, delay = 0, lowpass = 1200 } = {}) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const env = c.createGain();
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(env).connect(c.destination);
  src.start(t0);
}

const sfx = {
  castLaunch() { tone(300, 0.22, { type: 'triangle', gain: 0.08, slideTo: 620 }); noiseBurst(0.18, { gain: 0.05, lowpass: 2400 }); },
  splash() { noiseBurst(0.28, { gain: 0.2, lowpass: 900 }); tone(180, 0.12, { type: 'sine', gain: 0.06, slideTo: 90 }); },
  nibble() { tone(660, 0.05, { type: 'square', gain: 0.05 }); },
  bite() { tone(880, 0.09, { type: 'square', gain: 0.12 }); tone(1180, 0.09, { type: 'square', gain: 0.12, delay: 0.1 }); },
  hookSet() { tone(420, 0.12, { type: 'triangle', gain: 0.12, slideTo: 760 }); },
  reelTick() { tone(240, 0.03, { type: 'square', gain: 0.03 }); },
  surge() { tone(140, 0.3, { type: 'sawtooth', gain: 0.07, slideTo: 90 }); },
  snap() { tone(520, 0.3, { type: 'sawtooth', gain: 0.12, slideTo: 120 }); },
  escape() { tone(320, 0.35, { type: 'triangle', gain: 0.1, slideTo: 150 }); },
  coin() { tone(1046, 0.09, { type: 'square', gain: 0.08 }); tone(1568, 0.12, { type: 'square', gain: 0.08, delay: 0.07 }); },
  buy() { tone(660, 0.1, { type: 'square', gain: 0.1 }); tone(880, 0.1, { type: 'square', gain: 0.1, delay: 0.09 }); tone(1320, 0.16, { type: 'square', gain: 0.1, delay: 0.18 }); },
  deny() { tone(220, 0.16, { type: 'square', gain: 0.08, slideTo: 160 }); },
  catchJingle(big) {
    const base = big ? 523 : 587;
    tone(base, 0.12, { type: 'triangle', gain: 0.13 });
    tone(base * 1.26, 0.12, { type: 'triangle', gain: 0.13, delay: 0.11 });
    tone(base * 1.5, 0.22, { type: 'triangle', gain: 0.14, delay: 0.22 });
    if (big) tone(base * 2, 0.3, { type: 'triangle', gain: 0.1, delay: 0.34 });
  },
};
