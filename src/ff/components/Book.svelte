<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let title;
  export let label = "";
  export let tone = "ink";
  export let w = 50;
  export let h = 170;
  export let x;
  export let y;
  export let onOpen = () => {};
</script>

<Toy {x} {y} {w} {h} className={"book tone-" + tone} label={(label || title) + " — open"} on:click={(e) => { sfx("page"); onOpen(e.detail); }}>
  <span>{title}</span>
</Toy>
