<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let on = false;
  export let onToggle = () => {};
  export let x = 845;
  export let y = 402;
</script>

<Toy {x} {y} w={120} h={160} className={"lamp" + (on ? " on" : "")} label={on ? "lamp — lights back on" : "lamp — mood lighting"}
  on:click={() => { sfx("bloop", on ? 620 : 260); onToggle(!on); }}>
  <div class="lamp-base" /><div class="lamp-arm" /><div class="lamp-bulb" /><div class="lamp-shade" />
</Toy>
