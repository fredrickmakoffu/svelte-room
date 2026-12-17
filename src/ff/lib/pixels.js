// Pixel-dissolve transition between scenes.
let cv = null;
const SZ = 26;
function ensure() {
  if (!cv) {
    cv = document.createElement("canvas");
    cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:400;pointer-events:none";
    document.body.appendChild(cv);
  }
  const d = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * d;
  cv.height = innerHeight * d;
  const c = cv.getContext("2d");
  c.setTransform(d, 0, 0, d, 0, 0);
  return c;
}
function cells() {
  const a = [];
  for (let y = 0; y < innerHeight; y += SZ) for (let x = 0; x < innerWidth; x += SZ) a.push([x, y]);
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function run(dur, step) {
  return new Promise((res) => {
    const t0 = performance.now();
    const f = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      step(p);
      p < 1 ? requestAnimationFrame(f) : res();
    };
    requestAnimationFrame(f);
  });
}
function cover(colors) {
  const c = ensure();
  const a = cells();
  let n = 0;
  const col = colors || ["#141414"];
  if (reduced()) {
    c.fillStyle = col[0];
    c.fillRect(0, 0, innerWidth, innerHeight);
    return Promise.resolve();
  }
  return run(420, (p) => {
    const to = Math.floor(p * a.length);
    for (; n < to; n++) {
      c.fillStyle = Math.random() < 0.85 ? col[0] : col[(Math.random() * col.length) | 0];
      c.fillRect(a[n][0], a[n][1], SZ, SZ);
    }
  }).then(() => {
    c.fillStyle = col[0];
    c.fillRect(0, 0, innerWidth, innerHeight);
  });
}
function reveal() {
  if (!cv) return Promise.resolve();
  const c = cv.getContext("2d");
  const a = cells();
  let n = 0;
  if (reduced()) {
    c.clearRect(0, 0, innerWidth, innerHeight);
    return Promise.resolve();
  }
  return run(460, (p) => {
    const to = Math.floor(p * a.length);
    for (; n < to; n++) c.clearRect(a[n][0], a[n][1], SZ, SZ);
  }).then(() => c.clearRect(0, 0, innerWidth, innerHeight));
}
export const Pixels = { cover, reveal };
