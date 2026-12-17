<script>
  import { onMount } from "svelte";

  export let origin = null;
  export let onClose;
  export let label = "";

  let el;
  let wrap;
  let closing = false;

  function anim(rev) {
    if (!el || !el.animate) return Promise.resolve();
    const r = el.getBoundingClientRect();
    const dx = origin ? origin.x - (r.left + r.width / 2) : 0, dy = origin ? origin.y - (r.top + r.height / 2) : 80;
    const k = [{ transform: `translate(${dx}px,${dy}px) scale(.12) rotate(-6deg)`, opacity: 0 }, { transform: "none", opacity: 1 }];
    return el.animate(rev ? [...k].reverse() : k, {
      duration: rev ? 220 : 460,
      easing: rev ? "cubic-bezier(.5,0,.75,0)" : "cubic-bezier(.3,1.35,.5,1)",
      fill: "both",
    }).finished;
  }

  function close() {
    if (closing) return;
    closing = true;
    wrap && wrap.classList.add("closing");
    anim(true).then(onClose, onClose);
  }

  onMount(() => {
    anim(false);
    const f = el.querySelector("[data-autofocus]");
    f && f.focus({ preventScroll: true });
    const k = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
</script>

<div class="modal-wrap" bind:this={wrap} role="dialog" aria-modal="true" aria-label={label}>
  <div class="backdrop" on:click={close} role="presentation" />
  <div class="modal" bind:this={el}><slot {close} /></div>
</div>
