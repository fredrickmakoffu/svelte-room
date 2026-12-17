<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let x = 608;
  export let y = 500;

  const LEAVES = [[-38, 40, 96, 0], [-14, 46, 124, -0.6], [12, 44, 116, -1.2], [36, 40, 92, -1.8], [-60, 34, 70, -2.4], [58, 34, 72, -3]];
  let k = 0;
</script>

<Toy {x} {y} w={140} h={220} className={"plant" + (k % 2 ? " rustle" : "")} label="plant — rustle the leaves" on:click={() => { k += 1; sfx("page"); }}>
  {#each LEAVES as [a, w, h, d]}
    <div class="leaf" style="--a:{a}deg;--w:{w}px;--h:{h}px;--g:var(--w);--d:{d}s" />
  {/each}
  <div class="pot-rim" /><div class="pot" />
</Toy>
