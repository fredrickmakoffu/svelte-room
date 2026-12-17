<script>
  import Glyph from "./Glyph.svelte";
  import { drag } from "../../lib/drag.js";
  import { DESK_DATA as DK } from "../../data/desktop.js";

  export let id;
  export let x;
  export let y;
  export let onOpen;

  $: it = DK.items[id];
  let pos = { x, y };
  $: pos = { x, y };
</script>

<div
  class="dk-icon"
  style="left:{pos.x}px;top:{pos.y}px"
  role="button"
  tabindex="0"
  aria-label={"open " + it.name}
  use:drag={{ pos, setPos: (p) => (pos = p), threshold: 5, onTap: (e) => onOpen(id, e.currentTarget) }}
  on:keydown={(e) => e.key === "Enter" && onOpen(id, e.currentTarget)}
>
  <Glyph icon={it.icon} /><span>{it.name}</span>
</div>
