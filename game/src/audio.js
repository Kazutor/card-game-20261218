// Tiny WebAudio synth: bubbling picks, a brew boom, win/lose stings.
let ctx = null, muted = false;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  const a = ac(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  pick: n => tone(420 + n * 160, 0.14, 'sine', 0.1, 220),
  unpick: () => tone(520, 0.1, 'sine', 0.07, -200),
  brew: big => { tone(big ? 90 : 140, 0.5, 'sawtooth', 0.16, -60); tone(660, 0.3, 'triangle', 0.1, 440); },
  hurt: () => tone(200, 0.35, 'square', 0.09, -110),
  ward: () => { tone(880, 0.18, 'triangle', 0.1); setTimeout(() => tone(1320, 0.22, 'triangle', 0.1), 90); },
  perfect: () => [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.24, 'triangle', 0.11), i * 80)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.12), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36, 'triangle', 0.11), i * 160)),
  toggleMute: () => (muted = !muted),
};
