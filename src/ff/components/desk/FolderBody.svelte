<script>
  import Glyph from "./Glyph.svelte";
  import { DESK_DATA as DK } from "../../data/desktop.js";
  export let it;
  export let onOpen;
</script>

<div class="dk-folder">
  {#each it.children as c}
    <button class="dk-file" on:click={(e) => onOpen(c, e.currentTarget)}><Glyph icon={DK.items[c].icon} /><span>{DK.items[c].name}</span></button>
  {/each}
</div>
