// audio.js — every sound is synthesized with WebAudio inside this file:
// no audio files, no network. The context is created on the first user
// gesture (browsers require that); until then every call is a safe no-op.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, duration, type, gainValue, when = 0) {
  if (muted || !ctx) return;
  try {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainValue, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

function noiseBurst(duration, gainValue, filterFreq) {
  if (muted || !ctx) return;
  try {
    const t0 = ctx.currentTime;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

// Named sounds, one per story beat.
export const sounds = {
  click() {
    tone(660, 0.07, 'triangle', 0.12);
  },
  hover() {
    tone(880, 0.04, 'sine', 0.04);
  },
  unlock() {
    tone(392, 0.12, 'triangle', 0.14);
    tone(523, 0.16, 'triangle', 0.14, 0.1);
  },
  take() {
    tone(523, 0.09, 'sine', 0.12);
    tone(784, 0.12, 'sine', 0.1, 0.08);
  },
  pour() {
    noiseBurst(0.5, 0.1, 900);
  },
  ignite() {
    noiseBurst(0.35, 0.16, 2400);
    tone(220, 0.5, 'sine', 0.08);
    tone(330, 0.6, 'sine', 0.06, 0.15);
  },
  signal() {
    tone(1046, 0.12, 'square', 0.05);
    tone(1046, 0.12, 'square', 0.05, 0.2);
    tone(1318, 0.3, 'square', 0.05, 0.4);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, i * 0.14));
  },
  hint() {
    tone(330, 0.12, 'sine', 0.07);
  },
};

// Play the sound that matches a world action's result.
export function playActionSound(result) {
  switch (result) {
    case 'unlock': sounds.unlock(); break;
    case 'take': sounds.take(); break;
    case 'pour': sounds.pour(); break;
    case 'ignite': sounds.ignite(); break;
    case 'signal': sounds.signal(); sounds.win(); break;
    case 'talk': sounds.click(); break;
    case 'hint': sounds.hint(); break;
    default: sounds.click(); break;
  }
}
