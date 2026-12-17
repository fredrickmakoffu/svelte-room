<script>
  import { onMount } from "svelte";
  import { drag } from "../../lib/drag.js";
  import { sfx } from "../../lib/sfx.js";
  import { DESK_DATA as DK } from "../../data/desktop.js";

  export let w;
  export let top = false;
  export let size = 420;
  export let onFocus;
  export let onClose;
  export let onMove;

  let el;
  let closing = false;
  $: it = DK.items[w.id];
  $: width = Math.min(size, innerWidth - 24);

  onMount(() => {
    if (!el.animate) return;
    const r = el.getBoundingClientRect(), o = w.from;
    const dx = o ? o.x - (r.left + r.width / 2) : 0, dy = o ? o.y - (r.top + r.height / 2) : 30;
    el.animate([{ transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.2,0,0,1)" });
  });

  function close() {
    if (closing) return;
    closing = true;
    sfx("bloop", 300);
    if (!el.animate) return onClose();
    el.animate([{ transform: "none", opacity: 1 }, { transform: "scale(.94)", opacity: 0 }], { duration: 140, easing: "ease-in", fill: "forwards" }).finished.then(onClose);
  }
</script>

<div bind:this={el} class={"dk-win t-" + it.type + (top ? " is-top" : "")} style="left:{w.x}px;top:{w.y}px;width:{width}px;z-index:{w.z}" on:pointerdown={onFocus} role="dialog" aria-label={it.name}>
  <div class="dk-bar" use:drag={{ pos: { x: w.x, y: w.y }, setPos: onMove }}>
    <span class="dk-title">{it.name}</span>
    <button class="dk-x" on:pointerdown|stopPropagation on:click={close} aria-label="Close">✕</button>
  </div>
  <div class="dk-body"><slot /></div>
</div>
