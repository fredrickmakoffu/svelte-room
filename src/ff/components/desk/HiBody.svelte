<script>
  import { DESK_DATA as DK } from "../../data/desktop.js";
  let n = "";
  let m = "";
  let sent = false;
  $: href = "mailto:" + DK.email + "?subject=" + encodeURIComponent("hi from " + (n || "the room")) + "&body=" + encodeURIComponent(m);
</script>

<div class="dk-hi">
  <!-- svelte-ignore a11y-autofocus -->
  <label><span>name&gt;</span><input bind:value={n} placeholder="who's this" autofocus /></label>
  <label><span>msg&gt;</span><textarea rows="4" bind:value={m} placeholder="say anything" /></label>
  <div class="dk-actions">
    <a class="dk-btn primary" {href} on:click={() => (sent = true)}>send ↵</a>
    <span class="dk-small">{sent ? "> opening your mail app…" : "goes to " + DK.email}</span>
  </div>
</div>
