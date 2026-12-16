// audio.js — tiny WebAudio chimes, no audio files. A soft marimba pluck for
// finds, a low thud for misses, and a little arpeggio when a page is done.

let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = .16) {
  const ac = ensure();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + .012);
  amp.gain.exponentialRampToValueAtTime(.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + .05);
}

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

export function playFind(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, .34, "triangle", .2);
  tone(base * 1.5, .07, .3, "sine", .13);
}

export function playMiss() {
  tone(150, 0, .22, "sawtooth", .07);
  tone(110, .05, .26, "sine", .12);
}

export function playHint() {
  tone(1180, 0, .2, "sine", .1);
  tone(1560, .1, .26, "sine", .09);
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .5, "triangle", .17));
}

export function playClick() {
  tone(880, 0, .08, "sine", .06);
}
