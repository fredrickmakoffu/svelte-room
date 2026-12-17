<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let x = 1420;
  export let y = 330;

  const OPEN = [82.41, 110, 146.83, 196, 246.94, 329.63];
  const CHORD = [98, 123.47, 146.83, 196, 246.94, 392];
  let buzz = [0, 0, 0, 0, 0, 0];

  const hit = (i) => (buzz = buzz.map((v, j) => (j === i ? v + 1 : v)));
  const pl = (i) => { sfx("pluck", OPEN[i]); hit(i); };
  const strum = () => CHORD.forEach((f, i) => { sfx("pluck", f, i * 0.035); setTimeout(() => hit(i), i * 35); });
</script>

<Toy {x} {y} w={150} h={400} className="guitar" label="guitar — strum it, or brush the strings" on:click={strum}>
  <div class="g-rot">
    <div class="g-head" /><div class="g-neck" /><div class="g-bot" /><div class="g-top" /><div class="g-hole" /><div class="g-bridge" />
    <div class="g-strings">
      {#each OPEN as _, i}
        <span on:pointerenter={() => pl(i)}>
          {#key buzz[i]}<i class={buzz[i] ? "buzz" : ""} />{/key}
        </span>
      {/each}
    </div>
  </div>
</Toy>
