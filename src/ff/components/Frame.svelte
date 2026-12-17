<script>
  import { getContext } from "svelte";
  import { sfx } from "../lib/sfx.js";

  export let id = null;
  export let x;
  export let y;
  export let w;
  export let h;
  export let color = "var(--acid)";
  export let tilt = 0;
  export let label = "photo";
  export let src = null;
  export let full = null;
  export let caption = "";
  export let alt = "";
  export let onOpen = () => {};

  const { scale, setHint, poked } = getContext("room");
  let pos = { x, y };
  let rot = tilt;
  let drag = false;
  let st = null;
  let dist = 0;
  $: moved = pos.x !== x || pos.y !== y;

  function down(e) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    st = { px: e.clientX, py: e.clientY, sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y, lx: e.clientX };
    dist = 0;
    drag = true;
    setHint(null);
    poked();
  }
  function move(e) {
    if (!drag) return;
    const vx = e.clientX - st.lx;
    st.lx = e.clientX;
    dist = Math.max(dist, Math.hypot(e.clientX - st.sx, e.clientY - st.sy));
    pos = {
      x: Math.max(0, Math.min(1600 - w, st.x + (e.clientX - st.px) / $scale)),
      y: Math.max(20, Math.min(690 - h, st.y + (e.clientY - st.py) / $scale)),
    };
    rot = Math.max(-20, Math.min(20, -vx * 1.4));
  }
  function up(e) {
    if (!drag) return;
    drag = false;
    rot = tilt;
    sfx("bloop", 300);
    if (dist < 6 && src) onOpen(e);
  }
  function key(e) {
    if (src && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onOpen(e);
    }
  }
</script>

<div
  class={"frame" + (drag ? " dragging" : "")}
  style="left:{pos.x}px;top:{pos.y}px;width:{w}px;height:{h}px;--c:{color};transform:rotate({rot}deg)"
  role={src ? "button" : undefined}
  tabindex={src ? 0 : undefined}
  aria-label={src ? (caption || label) + " — press Enter to view" : undefined}
  on:pointerdown={down}
  on:pointermove={move}
  on:pointerup={up}
  on:pointercancel={up}
  on:keydown={key}
  on:pointerenter={() => !drag && setHint(src ? "frame — drag it, click to open" : "frame — drag it around")}
  on:pointerleave={() => setHint(null)}
>
  {#if !moved}<div class="frame-nail" /><div class="frame-str" />{/if}
  <div class="frame-box">
    <div class="photo">
      {#if src}<img {src} alt={alt || caption || label} draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none" />{:else}{label}{/if}
    </div>
  </div>
</div>
