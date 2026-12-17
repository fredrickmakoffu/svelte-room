<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let x = 1196;
  export let y = 500;
  let level = 1;
  let puffs = 0;
  $: empty = level <= 0.01;

  function click() {
    if (empty) { level = 1; puffs += 1; sfx("pour"); }
    else { level = Math.max(0, +(level - 0.34).toFixed(2)); sfx("bloop", 420); }
  }
</script>

<Toy {x} {y} w={64} h={60} className={"mug" + (empty ? " cold" : "")} label={empty ? "coffee — refill" : "coffee — take a sip"} on:click={click}>
  {#each [10, 20, 30] as sx, i}<i class="steam" style="--x:{sx}px;--d:{i * 0.6}s" />{/each}
  {#if puffs > 0}
    {#key puffs}
      {#each [4, 18, 30] as sx, i}<i class="puff" style="--x:{sx}px;animation-delay:{i * 90}ms" />{/each}
    {/key}
  {/if}
  <div class="mug-handle" /><div class="mug-body" /><div class="mug-rim" />
  <div class="mug-coffee" style="transform:translateY({(1 - level) * 3}px) scale({0.5 + 0.5 * level});opacity:{empty ? 0 : 1}" />
</Toy>
