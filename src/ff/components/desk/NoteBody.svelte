<script>
  export let it;
  export let onOpen = null; // passed to every body; unused here
</script>

<div class="dk-note">
  {#each it.text as t, i}<p>{i === 0 ? "> " : ""}{t}</p>{/each}
  <span class="dk-caret" />
</div>
