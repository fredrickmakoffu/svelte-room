<script>
  import { sfx } from "../../lib/sfx.js";
  export let it;
  export let onOpen = null; // passed to every body; unused here
  let p = -1;
</script>

<div class="dk-keys">
  {#each it.keys as k, i}
    <button class={"dk-key" + (p === i ? " down" : "")} style="animation-delay:{i * 50}ms"
      on:pointerdown={() => { p = i; sfx("bloop", 300 + i * 70); }} on:pointerup={() => (p = -1)} on:pointerleave={() => (p = -1)}>{k}</button>
  {/each}
</div>
