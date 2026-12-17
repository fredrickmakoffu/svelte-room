// WebAudio synth: radio loop, guitar plucks, meow/purr, pour, UI blips.
let ctx = null, master = null, muted = false, radio = null;
const cache = {};

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function get() {
  if (!ctx) return null;
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.05);
}
function ks(f) {
  const c = ac(), k = f.toFixed(2);
  if (cache[k]) return cache[k];
  const sr = c.sampleRate, len = Math.floor(sr * 2.4), buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
  const N = Math.max(2, Math.round(sr / f)), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let p = 0;
  for (let i = 0; i < len; i++) {
    const n = (p + 1) % N;
    d[i] = ring[p];
    ring[p] = (ring[p] + ring[n]) * 0.4985;
    p = n;
  }
  cache[k] = buf;
  return buf;
}
function pluck(f, when, vol) {
  const c = get();
  if (!c) return;
  const s = c.createBufferSource();
  s.buffer = ks(f);
  const g = c.createGain();
  g.gain.value = vol || 0.32;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2800;
  s.connect(lp).connect(g).connect(master);
  s.start(c.currentTime + (when || 0));
}
function tone(f, dur, type, vol, f2) {
  const c = get();
  if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
  o.type = type || "sine";
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol || 0.15, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function bloop(f) {
  tone(f || 520, 0.18, "sine", 0.16, (f || 520) * 0.55);
}
function whirr() {
  tone(200, 1.2, "triangle", 0.08, 900);
}
function page() {
  const c = get();
  if (!c) return;
  const b = c.createBuffer(1, c.sampleRate * 0.18, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const s = c.createBufferSource();
  s.buffer = b;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2400;
  const g = c.createGain();
  g.gain.value = 0.25;
  s.connect(bp).connect(g).connect(master);
  s.start();
}
function meow() {
  const c = get();
  if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter(), t = c.currentTime;
  o.type = "sawtooth";
  o.frequency.setValueAtTime(480, t);
  o.frequency.linearRampToValueAtTime(820, t + 0.16);
  o.frequency.linearRampToValueAtTime(560, t + 0.42);
  bp.type = "bandpass";
  bp.frequency.value = 1300;
  bp.Q.value = 2;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(bp).connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.5);
}
function purr() {
  const c = get();
  if (!c) return;
  const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain(), lp = c.createBiquadFilter(), t = c.currentTime;
  o.type = "sawtooth";
  o.frequency.value = 55;
  lfo.frequency.value = 24;
  lg.gain.value = 0.06;
  lfo.connect(lg).connect(g.gain);
  lp.type = "lowpass";
  lp.frequency.value = 260;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.08, t + 0.2);
  g.gain.linearRampToValueAtTime(0, t + 1.6);
  o.connect(lp).connect(g).connect(master);
  o.start(t);
  lfo.start(t);
  o.stop(t + 1.7);
  lfo.stop(t + 1.7);
}
function pour() {
  const c = get();
  if (!c) return;
  const b = c.createBuffer(1, c.sampleRate * 0.9, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
  const s = c.createBufferSource();
  s.buffer = b;
  const bp = c.createBiquadFilter(), t = c.currentTime;
  bp.type = "bandpass";
  bp.Q.value = 6;
  bp.frequency.setValueAtTime(500, t);
  bp.frequency.linearRampToValueAtTime(1400, t + 0.9);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.1);
  g.gain.linearRampToValueAtTime(0, t + 0.9);
  s.connect(bp).connect(g).connect(master);
  s.start(t);
}
function startRadio() {
  const c = get();
  if (!c || radio) return;
  const bus = c.createGain();
  bus.gain.setValueAtTime(0, c.currentTime);
  bus.gain.linearRampToValueAtTime(0.55, c.currentTime + 0.6);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1900;
  bus.connect(lp).connect(master);
  const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], beat = 60 / 84;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let step = 0, next = c.currentTime + 0.08;
  const note = (m, t, d, type, v) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.value = mtof(m);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + d + 0.05);
  };
  const kick = (t) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 0.3);
  };
  const hb = c.createBuffer(1, c.sampleRate * 0.05, c.sampleRate), hd = hb.getChannelData(0);
  for (let i = 0; i < hd.length; i++) hd[i] = (Math.random() * 2 - 1) * (1 - i / hd.length);
  const hat = (t, v) => {
    const s = c.createBufferSource();
    s.buffer = hb;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6500;
    const g = c.createGain();
    g.gain.value = v;
    s.connect(hp).connect(g).connect(bus);
    s.start(t);
  };
  const arp = [0, 2, 1, 3, 2, 1, 3, 0];
  const timer = setInterval(() => {
    while (next < c.currentTime + 0.25) {
      const ch = chords[Math.floor(step / 8) % 4], e = step % 8, t = next + (e % 2 ? beat * 0.06 : 0);
      if (e === 0) {
        ch.forEach((m) => note(m, t, beat * 3.6, "triangle", 0.045));
        note(ch[0] - 24, t, beat * 3, "sine", 0.2);
      }
      if (e === 0 || e === 5) kick(t);
      if (e === 4) hat(t, 0.2);
      if (e % 2 === 1) hat(t, 0.08);
      note(ch[arp[e]] + 12, t, beat * 0.55, "sine", 0.07);
      step++;
      next += beat / 2;
    }
  }, 40);
  radio = { bus, timer };
}
function stopRadio() {
  if (!radio || !ctx) return;
  const r = radio;
  radio = null;
  clearInterval(r.timer);
  r.bus.gain.cancelScheduledValues(ctx.currentTime);
  r.bus.gain.setValueAtTime(r.bus.gain.value, ctx.currentTime);
  r.bus.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);
  setTimeout(() => r.bus.disconnect(), 600);
}

export const RoomAudio = { unlock: ac, setMuted, pluck, bloop, whirr, page, meow, purr, pour, startRadio, stopRadio };
