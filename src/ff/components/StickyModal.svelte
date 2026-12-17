<script>
  import Modal from "./Modal.svelte";
  import { RoomAudio } from "../lib/audio.js";

  export let idx;
  export let origin;
  export let onClose;
  export let data;
  export let toggle;

  $: s = data[idx];
</script>

<Modal {origin} {onClose} label={s.title} let:close>
  <div class={"sticky-big tone-" + s.tone} style="transform:rotate({s.rotate * 0.5}deg)">
    <button class="close" data-autofocus on:click={close} aria-label="Close">✕</button>
    <span class="s-label">{s.title}</span>
    {#each s.tasks as t, j}
      <button class={"task-btn" + (t.done ? " done" : "")} aria-pressed={t.done} on:click={() => { toggle(idx, j); RoomAudio.bloop(t.done ? 380 : 760); }}>
        <span class="box">{t.done ? "✓" : ""}</span><span class="txt">{t.text}</span>
      </button>
    {/each}
  </div>
</Modal>
