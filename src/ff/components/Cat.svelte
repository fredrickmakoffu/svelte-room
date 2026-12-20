<script>
  import { onMount } from "svelte";
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let x = 218;
  export let y = 595;

  let el = null;
  let eye = { x: 0, y: 0 };
  let happy = false;
  let hearts = [];
  let say = 0;
  const pet = { d: 0, lx: null, ly: null, timer: null };

  onMount(() => {
    const mv = (e) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width * 0.45), dy = e.clientY - (r.top + r.height * 0.25);
      const d = Math.hypot(dx, dy) || 1, m = Math.min(4, d / 30);
      eye = { x: (dx / d) * m, y: (dy / d) * m };
    };
    window.addEventListener("pointermove", mv);
    return () => window.removeEventListener("pointermove", mv);
  });

  function petMove(e) {
    if (pet.lx != null) pet.d += Math.hypot(e.clientX - pet.lx, e.clientY - pet.ly);
    pet.lx = e.clientX;
    pet.ly = e.clientY;
    if (pet.d > 260) {
      pet.d = 0;
      if (!happy) sfx("purr");
      happy = true;
      hearts = [...hearts.slice(-5), { id: Date.now(), x: 40 + Math.random() * 120 }];
      clearTimeout(pet.timer);
      pet.timer = setTimeout(() => (happy = false), 1800);
    }
  }
</script>

<Toy bind:el {x} {y} w={176} h={141} className={"cat cat-toy" + (happy ? " happy" : "")} label={happy ? "cat — purrrrr" : "cat — pet gently"}
  on:click={() => { say += 1; sfx("meow"); }} on:pointermove={petMove} on:pointerout={() => (pet.lx = null)}>
  <div class="cat-inner">
    <div class="cushion" /><div class="cat-tail" /><div class="cat-body" />
    <div class="cat-head">
      <div class="ear l" /><div class="ear r" />
      <div class="eye l"><i style="transform:translate({eye.x}px,{eye.y}px)" /></div>
      <div class="eye r"><i style="transform:translate({eye.x}px,{eye.y}px)" /></div>
      <div class="nose" />
    </div>
    <div class="paw" style="left:70px" /><div class="paw" style="left:118px" />
    {#each hearts as h (h.id)}<span class="heart" style="--x:{h.x}px" />{/each}
    {#if say > 0}{#key say}<div class="bubble">mrrp!</div>{/key}{/if}
  </div>
</Toy>
