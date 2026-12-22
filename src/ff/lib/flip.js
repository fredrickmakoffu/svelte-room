// Page-turn physics for the book reader.
//
// One number drives everything: `p`, the turn progress, 0 = still on the spread
// you were reading, 1 = fully on the spread you are turning to. A damped spring
// moves `p`, the DOM reads it from CSS variables (--p, --deg, --shade, --cast),
// so a turn can be grabbed, reversed or interrupted mid-flight without Svelte
// re-rendering a single node. No dependencies, no DOM — pure math.
//
// Software damping budget: stiffness 210 / damping 27 is ~0.93 damped, which
// settles a full page in ~330 ms with no visible bounce — an Apple-ish sheet
// rather than a spring toy.

export const SPRING = { stiffness: 210, damping: 27 };

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// A turn starts parked at p with an optional inherited velocity (px/s in p-space).
export function createTurn({ dir = 1, from = null, to = null, p = 0, v = 0 } = {}) {
  return { dir, from, to, p, v, target: p >= 0.5 ? 1 : 0, done: false };
}

// Advance the spring one frame. Sub-stepped so a slow frame (or a tab switch)
// can never fling `p` out of the 0..1 range and blow up the drawing.
export function stepSpring(state, dt, spring = SPRING) {
  const { stiffness: k, damping: c } = spring;
  const t = clamp(dt || 1 / 60, 0, 0.064);
  const n = Math.max(1, Math.ceil(t / (1 / 240)));
  const h = t / n;
  let { p, v } = state;
  for (let i = 0; i < n; i++) {
    const a = -k * (p - state.target) - c * v;
    v += a * h;
    p += v * h;
  }
  if (Math.abs(p - state.target) < 0.0015 && Math.abs(v) < 0.05) {
    state.p = state.target;
    state.v = 0;
    state.done = true;
  } else {
    state.p = p;
    state.v = v;
  }
  return state;
}

// Angle of the turning sheet in degrees. A forward turn peels the right page
// over the gutter and lands it on the left (-180° → 0°); a backward turn walks
// the same path back, so both directions share one sheet element.
export function leafAngle(dir, p) {
  const q = clamp(p, 0, 1);
  return dir > 0 ? -180 + 180 * q : -180 * q;
}

// Shading peaks while the sheet is edge-on and vanishes when it lies flat.
export function leafShade(dir, p) {
  const rad = (Math.abs(leafAngle(dir, p)) * Math.PI) / 180;
  return Math.sin(rad);
}

// Where a flick would land. Project velocity ~220 ms ahead (roughly how far a
// finger keeps travelling after lift-off), then commit only if that projection
// is past halfway — a quick flick turns the page from a short drag, a slow drag
// has to go most of the way.
export const FLICK_HORIZON = 0.22;
export function willCommit(p, v) {
  return p + v * FLICK_HORIZON >= 0.5;
}

// Rubber band past the ends of the book (only ever used for a short peel at a
// boundary, or an overshoot while dragging) so a dead end feels resisted.
export function rubber(x, limit = 0.12) {
  if (x <= 1) return x;
  return 1 + limit * (1 - 1 / (1 + (x - 1) / limit));
}

export function clampProgress(p) {
  return clamp(p, 0, 1);
}
