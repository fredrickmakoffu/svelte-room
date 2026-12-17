<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let text = "The.Room";
  export let x = 898;
  export let y = 40;
  let k = 0;
</script>

<Toy {x} {y} w={234} h={100} className="sign-toy" label="sign — give it a nudge" on:click={() => { k += 1; sfx("bloop", 740); }}>
  <div class="sign-nail" />
  <div class="sign-str" style="left:115px;transform:rotate(62deg)" />
  <div class="sign-str" style="left:115px;transform:rotate(-62deg)" />
  {#key k}
    <div class={"sign" + (k ? " hop" : "")}>
      {#each text.split("") as c, i}<span style="animation-delay:{i * 45}ms">{c}</span>{/each}
    </div>
  {/key}
</Toy>
