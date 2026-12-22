<script>
  export let p;
</script>

{#if p}
  {#if p.type === "cover"}
    <div class="pg-kicker">{p.kicker}</div>
    <div class="pg-date">{p.date}</div>
    <h2 class="pg-title">{p.title}</h2>
    {#if p.subtitle}<div class="pg-sub">{p.subtitle}</div>{/if}
    {#if p.status}<span class="pg-status">{p.status}</span>{/if}
    {#if p.meta && p.meta.length}
      <ul class="pg-meta">{#each p.meta as m}<li>{m}</li>{/each}</ul>
    {/if}
    {#if p.period}<div class="pg-meta-line">{p.period}</div>{/if}
    {#if p.note}<p class="pg-note">{p.note}</p>{/if}
  {:else if p.type === "text"}
    {#if p.heading}<div class="pg-h">{p.heading}</div>{/if}
    {#if p.body}<p class="pg-body">{p.body}</p>{/if}
    {#if p.stack && p.stack.length}
      <div class="pg-h">Stack</div>
      <div class="pg-chips">{#each p.stack as s}<span class="pg-chip">{s}</span>{/each}</div>
    {/if}
    {#if p.highlights && p.highlights.length}
      <div class="pg-h">Highlights</div>
      <ul class="pg-bullets">{#each p.highlights as it}<li>{it}</li>{/each}</ul>
    {/if}
    {#if p.links && p.links.length}
      <div class="pg-h">Links</div>
      <div class="pg-links">
        {#each p.links as l}
          {#if l.href}<a class="cbtn" href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>{/if}
        {/each}
      </div>
    {/if}
  {:else if p.type === "bullets"}
    {#if p.heading}<div class="pg-h">{p.heading}</div>{/if}
    {#if p.items && p.items.length}
      <ul class="pg-bullets">{#each p.items as it}<li>{it}</li>{/each}</ul>
    {/if}
  {:else if p.type === "images"}
    {#if p.heading}<div class="pg-h">{p.heading}</div>{/if}
    <div class={"pg-gallery" + (p.images.length === 1 ? " solo" : "")}>
      {#each p.images as img}
        <figure class="pg-fig">
          <a class="pg-shot" href={img.src} target="_blank" rel="noreferrer" title={img.caption || ""}>
            <img src={img.src} alt={img.caption || ""} />
          </a>
          {#if img.caption}<figcaption>{img.caption}</figcaption>{/if}
        </figure>
      {/each}
    </div>
  {/if}
{/if}
