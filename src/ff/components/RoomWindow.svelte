<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let night = false;
  export let onToggle = () => {};
  export let x = 570;
  export let y = 80;

  const STARS = [[30, 40, 0], [70, 120, 0.4], [150, 30, 0.8], [170, 140, 1.2], [40, 190, 0.2], [120, 90, 1.6], [180, 230, 0.6], [90, 250, 1]];
</script>

<Toy {x} {y} w={230} h={330} className="win-toy" label={night ? "window — make it day" : "window — make it night"}
  on:click={() => { sfx("bloop", night ? 660 : 330); onToggle(!night); }}>
  <div class="win-frame">
    <div class={"sky" + (night ? " night" : "")}>
      <div class="sky-day" /><div class="sky-night" />
      {#each STARS as s}<i class="star" style="left:{s[0]}px;top:{s[1]}px;animation-delay:{s[2]}s" />{/each}
      <div class="sun" /><div class="moon" />
      <div class="cloud" style="top:70px" /><div class="cloud c2" style="top:170px" />
      <div class="mull-v" /><div class="mull-h" />
    </div>
  </div>
</Toy>
<div class="rod" style="left:{x - 50}px;top:{y - 22}px;width:330px" />
<div class="curtain" style="left:{x - 44}px;top:{y - 18}px;width:74px;height:330px" />
<div class="curtain r" style="left:{x + 200}px;top:{y - 18}px;width:74px;height:330px" />
<div class="sill" style="left:{x - 22}px;top:{y + 322}px;width:274px;height:24px" />
