<script>
  import { onDestroy } from "svelte";
  export let onDone;

  const BOOT = ["fred.os v2026.10", "mounting /projects ......... ok", "mounting /work ............. ok", "loading rata.fm ............ ok", "welcome in."];
  let n = 0;
  let timer;

  function tick() {
    if (n < BOOT.length) {
      timer = setTimeout(() => { n += 1; tick(); }, n ? 120 : 60);
    } else {
      timer = setTimeout(onDone, 420);
    }
  }
  tick();
  onDestroy(() => clearTimeout(timer));
</script>

<div class="dk-boot" on:click={onDone} role="presentation">
  {#each BOOT.slice(0, n) as l}<div>{l}</div>{/each}<span class="dk-caret" />
</div>
