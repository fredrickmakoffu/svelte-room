<script>
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let night = false;
  /** @type {(v: boolean) => void} */
  export let onToggle = () => {};
  export let x = 570;
  export let y = 80;

  // x, y, twinkle delay, plus-shaped pixel star
  const STARS = [
    [24, 26, 0, 0], [64, 76, 0.4, 0], [128, 30, 0.8, 1], [168, 88, 1.2, 0],
    [34, 118, 0.2, 1], [152, 140, 1.6, 0], [22, 200, 0.6, 0], [66, 232, 1.0, 0],
    [146, 206, 0.3, 1], [176, 238, 0.9, 0],
  ];
</script>

<Toy {x} {y} w={230} h={330} className="win-toy" label={night ? "window — make it day" : "window — make it night"}
  on:click={() => { sfx("bloop", night ? 660 : 330); onToggle(!night); }}>
  <div class="win-frame">
    <div class={"sky" + (night ? " night" : "")}> 
      <div class="sky-day" /><div class="sky-night" />
      <i class="pane p1" /><i class="pane p2" /><i class="pane p3" /><i class="pane p4" />
      <div class="sun" /><div class="moon" />
      {#each STARS as s}<i class={"star" + (s[3] ? " plus" : "")} style="left:{s[0]}px;top:{s[1]}px;animation-delay:{s[2]}s" />{/each}
      <div class="bio-blob b1" /><div class="bio-blob b2" /><div class="bio-blob b3" /><div class="bio-blob b4" /><div class="bio-blob b5" /><div class="bio-blob b6" />
      <div class="bio-ground" /><i class="bio-branch" />
      <div class="mull-v" /><div class="mull-h" />
    </div>
  </div>
</Toy>
<div class="rod" style="left:{x - 50}px;top:{y - 22}px;width:330px" />
<div class="curtain" style="left:{x - 44}px;top:{y - 18}px;width:74px;height:330px" />
<div class="curtain r" style="left:{x + 200}px;top:{y - 18}px;width:74px;height:330px" />
<div class="sill" style="left:{x - 22}px;top:{y + 322}px;width:274px;height:24px" />
