<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let title;
  export let tasks = [];
  export let tone = "acid";
  export let rotate = 0;
  export let x;
  export let y;
  export let onOpen = () => {};
</script>

<Toy {x} {y} w={154} h={120} className={"sticky tone-" + tone} style="--r:{rotate}deg" label={title.toLowerCase() + " — open"}
  on:click={(e) => { sfx("bloop", 640); onOpen(e.detail); }}>
  <div class="paper">
    <span class="s-label">{title}</span>
    {#each tasks as t}<p class={"s-task" + (t.done ? " done" : "")}>{t.text}</p>{/each}
  </div>
  <div class="pin" />
</Toy>
