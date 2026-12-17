// Svelte action: drag with an optional movement threshold; a release without movement is a tap.
// params: { pos: {x,y}, setPos(p), threshold?, onTap?(e) } (kept current via update)
export function drag(node, params) {
  let p = params;
  let st = null;
  const down = (e) => {
    if (e.button > 0) return;
    node.setPointerCapture(e.pointerId);
    st = { px: e.clientX, py: e.clientY, x: p.pos.x, y: p.pos.y, moved: false };
  };
  const move = (e) => {
    if (!st) return;
    const dx = e.clientX - st.px, dy = e.clientY - st.py;
    if (!st.moved && Math.hypot(dx, dy) < (p.threshold || 0)) return;
    st.moved = true;
    p.setPos({ x: Math.max(-40, Math.min(innerWidth - 60, st.x + dx)), y: Math.max(36, Math.min(innerHeight - 40, st.y + dy)) });
  };
  const up = (e) => {
    const s = st;
    st = null;
    if (s && !s.moved && p.onTap) p.onTap(e);
  };
  const cancel = () => (st = null);
  node.addEventListener("pointerdown", down);
  node.addEventListener("pointermove", move);
  node.addEventListener("pointerup", up);
  node.addEventListener("pointercancel", cancel);
  return {
    update(next) { p = next; },
    destroy() {
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", cancel);
    },
  };
}
