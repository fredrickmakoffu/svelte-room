<script>
  import { setContext } from "svelte";
  import { writable } from "svelte/store";
  import { FLAGS } from "../lib/flags.js";

  export let dark = false;
  export let night = false;
  export let scale = 1;
  export let width = 1600;
  export let height = 900;
  export let bare = false;
  /** @type {(h?: string | null) => void} */
  export let onHint = () => {};
  export let onPoke = () => {};

  const scaleStore = writable(scale);
  $: scaleStore.set(scale);

  setContext("room", {
    setHint: (h) => onHint(h),
    poked: () => onPoke(),
    scale: scaleStore,
  });
</script>

<div class="ff-room" style="position:relative;width:{width * scale}px;height:{height * scale}px;overflow:hidden">
  <div
    class={"stage" + (dark ? " dark" : "") + (night ? " night" : "") + (FLAGS.shadows ? " shadows" : "")}
    style="width:{width}px;height:{height}px;{scale !== 1 ? `transform:scale(${scale})` : ''}"
  >
    {#if !bare}
      <div class="floor" />
      <div class="baseboard" />
      <div class="rug" />
    {/if}
    <slot />
    {#if !bare}
      <div class="darkness" />
      <div class="glow" />
    {/if}
  </div>
</div>
