// Synthesised sound: every noise in Embertide is made with WebAudio
// oscillators and filtered noise, so the game ships no audio files.
// The context is created lazily on the first user gesture, as browsers require.

import { G } from './state.js';

let ctx = null;
let master = null;

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.15, gain = 0.2, delay = 0 }) {
  if (G.muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise({ dur = 0.12, gain = 0.15, freq = 1200, delay = 0 }) {
  if (G.muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone({ freq: 660, end: 520, type: 'triangle', dur: 0.07, gain: 0.08 }); },
  card() { noise({ dur: 0.09, gain: 0.1, freq: 2400 }); tone({ freq: 520, end: 780, type: 'triangle', dur: 0.09, gain: 0.06 }); },
  draw() { noise({ dur: 0.06, gain: 0.05, freq: 3000 }); },
  hit() { noise({ dur: 0.14, gain: 0.22, freq: 500 }); tone({ freq: 180, end: 70, type: 'square', dur: 0.14, gain: 0.12 }); },
  bigHit() { noise({ dur: 0.28, gain: 0.3, freq: 320 }); tone({ freq: 120, end: 45, type: 'sawtooth', dur: 0.3, gain: 0.16 }); },
  block() { tone({ freq: 340, end: 300, type: 'triangle', dur: 0.12, gain: 0.12 }); noise({ dur: 0.06, gain: 0.06, freq: 1800 }); },
  burn() { noise({ dur: 0.22, gain: 0.1, freq: 900 }); tone({ freq: 300, end: 520, type: 'sawtooth', dur: 0.18, gain: 0.04 }); },
  hurt() { tone({ freq: 240, end: 120, type: 'square', dur: 0.18, gain: 0.14 }); },
  heal() { tone({ freq: 523, type: 'sine', dur: 0.25, gain: 0.1 }); tone({ freq: 784, type: 'sine', dur: 0.3, gain: 0.08, delay: 0.09 }); },
  gold() { tone({ freq: 1180, type: 'triangle', dur: 0.09, gain: 0.09 }); tone({ freq: 1560, type: 'triangle', dur: 0.14, gain: 0.09, delay: 0.07 }); },
  death() { tone({ freq: 420, end: 60, type: 'sine', dur: 0.5, gain: 0.14 }); noise({ dur: 0.4, gain: 0.06, freq: 700 }); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.32, gain: 0.11, delay: i * 0.12 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.4, gain: 0.11, delay: i * 0.16 })); },
  turn() { tone({ freq: 440, end: 587, type: 'triangle', dur: 0.12, gain: 0.07 }); },
};
