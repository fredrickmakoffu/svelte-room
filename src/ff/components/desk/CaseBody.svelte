<script>
  export let it;
  export let onOpen;
</script>

<div class="dk-case">
  <div class="dk-meta">
    <span class="dk-chip">{it.years}</span>
    {#each it.stack || [] as s}<span class="dk-chip ghost">{s}</span>{/each}
  </div>
  <h2>{it.title}</h2>
  <ul>{#each it.points as p}<li>{p}</li>{/each}</ul>
  {#if it.images && it.images.length}
    <div class="dk-case-shots">
      {#each it.images as img}
        <a href={img.src} target="_blank" rel="noreferrer" title={img.caption || ""}>
          <img src={img.src} alt={img.caption || it.title} />
        </a>
      {/each}
    </div>
  {/if}
  {#if it.links}
    <div class="dk-actions">
      {#each it.links as l}
        {#if l.href}
          <a class="dk-btn" href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>
        {:else}
          <button class="dk-btn" on:click={(e) => onOpen(l.open, e.currentTarget)}>{l.label} →</button>
        {/if}
      {/each}
    </div>
  {/if}
</div>
