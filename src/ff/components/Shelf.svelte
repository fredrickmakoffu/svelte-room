<script>
  import Book from "./Book.svelte";

  export let sections = [];
  export let onOpen = () => {};
  export let x = 100;
  export let y = 420;

  $: layout = build(sections, x, y);

  function build(sections, x, y) {
    let cur = x + 40, idx = 0;
    const books = [], ends = [], tags = [];
    sections.forEach((s, si) => {
      if (si > 0) { ends.push(cur + 4); cur += 56; }
      const start = cur;
      s.books.forEach((b) => {
        const bw = b.w || 50, bh = b.h || 170;
        books.push({ b, i: idx++, x: cur, y: y - bh, w: bw, h: bh });
        cur += bw + 6;
      });
      tags.push({ label: s.label, left: start + (cur - start) / 2 - 40 });
    });
    return { books, ends, tags, width: Math.max(400, cur - x + 40) };
  }
</script>

<div class="bracket" style="left:{x + 30}px;top:{y + 20}px" />
<div class="bracket" style="left:{x + layout.width - 52}px;top:{y + 20}px" />
{#each layout.books as bk (bk.i)}
  <Book title={bk.b.spine || bk.b.title} label={bk.b.tagline} tone={bk.b.tone} w={bk.w} h={bk.h} x={bk.x} y={bk.y} onOpen={(e) => onOpen(bk.b, bk.i, e)} />
{/each}
{#each layout.ends as l}<div class="bookend" style="left:{l}px;top:{y - 70}px" />{/each}
<div class="shelf-board" style="left:{x}px;top:{y}px;width:{layout.width}px" />
{#each layout.tags as t}<div class="tag" style="left:{t.left}px;top:{y + 42}px">{t.label}</div>{/each}
