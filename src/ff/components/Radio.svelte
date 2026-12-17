<script>
  import Toy from "./Toy.svelte";

  export let playing = false;
  export let onToggle = () => {};
  export let onPick = () => {};
  export let x = 1272;
  export let y = 484;
</script>

<Toy {x} {y} w={110} h={76} className={"radio" + (playing ? " playing" : "")} label={playing ? "radio — turn it off, or pick a track" : "radio — tune in, or pick a track"} on:click={() => onToggle(!playing)}>
  <div class="radio-body" /><div class="antenna" /><div class="speaker" />
  <div class="display">{#each [0, 1, 2, 3, 4] as i}<i style="--i:{i}" />{/each}</div>
  <div class="knob" />
  <button class="radio-pick" on:click|stopPropagation={(e) => onPick(e)} aria-label="choose a track">♫ tracks</button>
  {#if playing}
    {#each ["♪", "♫", "♪", "♬"] as n, i}<span class="note" style="--x:{8 + i * 22}px;--d:{i * 0.714}s">{n}</span>{/each}
  {/if}
</Toy>
