<script>
  import { getContext, createEventDispatcher } from "svelte";

  export let x;
  export let y;
  export let w;
  export let h;
  export let label;
  export let className = "";
  export let style = "";
  export let el = null;

  const { setHint, poked } = getContext("room");
  const dispatch = createEventDispatcher();
  let hov = false;

  $: if (hov) setHint(label);

  // Consumers read the original event from e.detail
  const act = (e) => {
    poked();
    dispatch("click", e);
  };
  const key = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      act(e);
    }
  };
</script>

<div
  bind:this={el}
  class={"toy " + className}
  style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{style}"
  role="button"
  tabindex="0"
  aria-label={label}
  on:pointerenter={() => { hov = true; setHint(label); }}
  on:pointerleave={() => { hov = false; setHint(null); }}
  on:focus={() => setHint(null)}
  on:click={act}
  on:keydown={key}
  on:pointermove
  on:pointerout
>
  <slot />
</div>
