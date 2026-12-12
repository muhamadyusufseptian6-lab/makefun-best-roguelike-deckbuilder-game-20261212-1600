// Tiny WebAudio lantern-bells: no audio files, every sound is two oscillators and an envelope.
let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur);
}

export const sfx = {
  play: () => { tone(660, 0.14, 'triangle'); tone(990, 0.18, 'sine', 0.08, 0.04); },
  hit: () => { tone(160, 0.16, 'square', 0.07); tone(90, 0.22, 'sine', 0.14); },
  block: () => tone(320, 0.12, 'triangle', 0.1),
  hurt: () => { tone(220, 0.2, 'sawtooth', 0.06); tone(146, 0.28, 'sine', 0.12, 0.05); },
  chain: (n) => tone(520 + n * 90, 0.22, 'triangle', 0.11),
  bell: () => { tone(196, 1.4, 'sine', 0.16); tone(294, 1.1, 'sine', 0.08); tone(392, 0.8, 'sine', 0.05); },
  coin: () => { tone(1180, 0.09, 'square', 0.045); tone(1560, 0.16, 'square', 0.045, 0.07); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, i * 0.18)),
};
