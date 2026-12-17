<script>
  import Modal from "./Modal.svelte";
  import { TRACKS, scRadio, playTrack, shufflePlay, startRadio, stopRadio } from "../lib/soundcloud.js";

  export let origin;
  export let onClose;

  let filter = "all";
  $: artists = [...new Set(TRACKS.map((t) => t.artist))];
  $: shown = TRACKS.map((t, i) => ({ ...t, i })).filter((t) => filter === "all" || t.artist === filter);
  $: counts = artists.reduce((m, a) => ({ ...m, [a]: TRACKS.filter((t) => t.artist === a).length }), {});

  const fmt = (sec) => Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
</script>

<Modal {origin} {onClose} label="choose a track" let:close>
  <div class="track-modal">
    <button class="close" data-autofocus on:click={close} aria-label="Close">✕</button>
    <span class="pg-kicker">radio · {TRACKS.length} tracks · shuffled</span>
    <h2>Pick a track</h2>
    <div class="track-controls">
      <button class="cbtn" on:click={() => ($scRadio.playing ? stopRadio() : startRadio())}>
        {$scRadio.playing ? "❚❚ pause" : "▶ play"}
      </button>
      <button class="cbtn" on:click={() => shufflePlay()}>⤨ shuffle</button>
    </div>
    <div class="track-filters" role="tablist" aria-label="Filter by artist">
      <button class="cbtn" class:on={filter === "all"} on:click={() => (filter = "all")}>all ({TRACKS.length})</button>
      {#each artists as a}
        <button class="cbtn" class:on={filter === a} on:click={() => (filter = a)}>{a} ({counts[a]})</button>
      {/each}
    </div>
    <div class="track-list">
      {#each shown as t (t.id)}
        <button class={"track-row" + ($scRadio.track === t.i ? " now" : "")} on:click={() => { playTrack(t.i); close(); }}>
          <span class="tr-title">{t.title}</span>
          <span class="tr-artist">{t.artist}</span>
          <span class="tr-dur">{t.duration ? fmt(t.duration) : ""}</span>
        </button>
      {/each}
    </div>
  </div>
</Modal>
