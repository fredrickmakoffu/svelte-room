<script>
  import { onDestroy } from "svelte";
  import Toy from "./Toy.svelte";
  import { sfx } from "../lib/sfx.js";

  export let x = 1206;
  export let y = 80;

  const baseSec = () => {
    const d = new Date();
    return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  };
  const start = { s: baseSec(), t: Date.now() };
  let t = start.s;
  let spin = 0;
  let spinning = false;

  const id = setInterval(() => (t = start.s + Math.floor((Date.now() - start.t) / 1000)), 1000);
  onDestroy(() => clearInterval(id));

  function click() {
    spin += 1;
    spinning = true;
    sfx("whirr");
    setTimeout(() => (spinning = false), 1400);
  }
  $: time = (t, new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).toLowerCase());
</script>

<Toy {x} {y} w={140} h={140} className={spinning ? "spinning" : ""} style="transform-origin:50% 50%" label={"clock — " + time + " · give it a spin"} on:click={click}>
  <div class="clock-face">
    {#each [0, 90, 180, 270] as a}<i class="tick" style="transform:rotate({a}deg) translateY(-44px)" />{/each}
  </div>
  <div class="hand h" style="transform:rotate({t / 120 + spin * 360}deg)" />
  <div class="hand m" style="transform:rotate({t / 10 + spin * 720}deg)" />
  <div class="hand s" style="transform:rotate({t * 6 + spin * 1440}deg)" />
  <div class="hub" />
</Toy>
