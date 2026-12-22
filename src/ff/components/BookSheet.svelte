<script>
  // Template-only component: JS-only lint passes cannot see the markup usage.
  // eslint-disable-next-line no-unused-vars
  import BookPage from "./BookPage.svelte";

  export let p;
  export let side = "left";
  export let pageNo = null;
</script>

<!-- Keyed on the page object: a new page gets a fresh scroll container, so a
     spread never opens half-scrolled from the one you just left. -->
{#key p}
  <div class="page {side}">
    <div class="pg-scroll">
      <div class="pg-inner" class:cover={p && p.type === "cover"}>
        <BookPage {p} />
      </div>
    </div>
    {#if pageNo != null}<span class="pg-folio">PAGE {pageNo}</span>{/if}
  </div>
{/key}
