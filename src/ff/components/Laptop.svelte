<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let onOpen = () => {};
  export let label = "projects/";
  export let x = 975;
  export let y = 438;
</script>

<Toy {x} {y} w={190} h={124} className="laptop" label="laptop — open projects" on:click={(e) => { sfx("bloop", 880); onOpen(e.detail); }}>
  <div class="lap-lid">
    <div class="lap-screen"><div class="lap-folder" /><span>{label}<i class="lap-cursor" /></span></div>
  </div>
  <div class="lap-base" />
</Toy>
