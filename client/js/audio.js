'use strict';

/* FATEBOUND — Audio system
   Procedural sound effects via Web Audio API. No external audio assets.
   Music is off by default per project requirements. */

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let ctx = null;

function ensureCtx() {
  if (!ctx && AudioCtx) {
    ctx = new AudioCtx();
  }
  return ctx;
}

const state = {
  sfxVolume: 0.7,
  musicVolume: 0.4,
  musicEnabled: false,
  muted: false,
};

function gainNode(volume = 1) {
  const g = ctx.createGain();
  g.gain.value = volume;
  g.connect(ctx.destination);
  return g;
}

function playTone(freq, type = 'sine', duration, whenOffset = 0, volume = 0.1, curve = 'exp') {
  const c = ensureCtx();
  if (!c) return;
  const t = c.currentTime + whenOffset;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.connect(g);
  g.connect(gainNode(volume));
  if (curve === 'exp') g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  else g.gain.linearRampToValueAtTime(0, t + duration);
  osc.start(t);
  osc.stop(t + duration);
}

function playNoise(duration, volume = 0.05, whenOffset = 0) {
  const c = ensureCtx();
  if (!c) return;
  const t = c.currentTime + whenOffset;
  const bufferSize = c.sampleRate * duration;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = c.createBufferSource();
  noise.buffer = buffer;
  const g = c.createGain();
  g.gain.value = volume;
  noise.connect(g);
  g.connect(gainNode(1));
  noise.start(t);
  noise.stop(t + duration);
}

const SFX = {
  cardDraw() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    [260, 330, 390, 520].forEach((f, i) => playTone(f, 'triangle', 0.09, i * 0.035, 0.08));
  },
  cardSelect() {
    if (state.muted) return;
    playTone(700, 'sine', 0.06, 0, 0.07);
  },
  cardPlay() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(520, 'square', 0.06, 0, 0.09);
    playTone(780, 'square', 0.1, 0.05, 0.07);
    playNoise(0.04, 0.04, 0.02);
  },
  cardFlip() {
    if (state.muted) return;
    playTone(400, 'sine', 0.05, 0, 0.06);
    playTone(500, 'sine', 0.05, 0.04, 0.06);
  },
  attack() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(150, 'sawtooth', 0.12, 0, 0.08);
    playTone(220, 'square', 0.08, 0.06, 0.06);
    playNoise(0.1, 0.07, 0.03);
  },
  block() {
    if (state.muted) return;
    playTone(600, 'square', 0.12, 0, 0.1);
    playTone(900, 'square', 0.12, 0.05, 0.08);
    playNoise(0.06, 0.05, 0.02);
  },
  damage() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(120, 'sawtooth', 0.25, 0, 0.1);
    playTone(90, 'sawtooth', 0.25, 0.08, 0.08);
    playNoise(0.15, 0.1, 0.05);
  },
  heal() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(520, 'sine', 0.16, 0, 0.1);
    playTone(660, 'sine', 0.16, 0.1, 0.09);
    playTone(780, 'sine', 0.2, 0.2, 0.08);
  },
  destroy() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(180, 'sawtooth', 0.3, 0, 0.1);
    playTone(130, 'sawtooth', 0.3, 0.1, 0.09);
    playNoise(0.3, 0.12, 0.05);
  },
  eliminate() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 4; i++) playTone(110 - i * 20, 'sawtooth', 0.25, i * 0.07, 0.1);
    playNoise(0.4, 0.15, 0.1);
  },
  victory() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    [520, 660, 780, 1040].forEach((f, i) => playTone(f, 'triangle', 0.25, i * 0.12, 0.1));
  },
  defeat() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    [320, 260, 200, 140].forEach((f, i) => playTone(f, 'sine', 0.3, i * 0.15, 0.1));
  },
  uiClick() {
    if (state.muted) return;
    playTone(900, 'sine', 0.04, 0, 0.05);
  },
  uiHover() {
    if (state.muted) return;
    playTone(1400, 'sine', 0.03, 0, 0.025);
  },
  turnStart() {
    if (state.muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(440, 'square', 0.15, 0, 0.09);
    playTone(554, 'square', 0.15, 0.1, 0.09);
    playTone(660, 'square', 0.25, 0.2, 0.1);
  },
  manaGain() {
    if (state.muted) return;
    playTone(880, 'sine', 0.1, 0, 0.06);
  },
};

function musicToggle(enabled) {
  state.musicEnabled = enabled;
  if (!enabled && state.musicNode) {
    state.musicNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
    setTimeout(() => { if (state.musicOsc) { state.musicOsc.stop(); state.musicOsc = null; } state.musicNode = null; }, 1100);
    return;
  }
  if (enabled) startMusic();
}

function startMusic() {
  const c = ensureCtx();
  if (!c || state.musicOsc) return;
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, c.currentTime);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, c.currentTime);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start();
  gain.gain.linearRampToValueAtTime(0.02, c.currentTime + 2);
  state.musicOsc = osc;
  state.musicNode = gain;
}

window.AudioSFX = SFX;
window.AudioState = state;
window.ensureAudio = ensureCtx;
window.musicToggle = musicToggle;

export { SFX, state, ensureCtx, musicToggle };
