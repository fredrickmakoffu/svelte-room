<script>
  import { onMount, onDestroy } from "svelte";
  import Modal from "./Modal.svelte";
  import BookPage from "./BookPage.svelte";
  import { ROOM_DATA } from "../data/room.js";
  import { RoomAudio } from "../lib/audio.js";
  import { buildSpreads } from "../lib/book-pages.js";

  export let idx;
  export let origin;
  export let onClose;

  const TONE = { ink: "var(--black)", paper: "var(--white)", acid: "var(--acid)", warm: "var(--warm)" };
  const BOOKS = ROOM_DATA.sections.flatMap((s) => s.books.map((b) => ({ ...b, section: b.section || s.label })));

  let bookIdx = idx;
  let spread = 0;
  let dir = 1;
  let turning = false;
  let timerMid = null;
  let timerEnd = null;

  $: b = BOOKS[bookIdx];
  $: spreads = buildSpreads(b);
  $: current = spreads[Math.min(spread, spreads.length - 1)] || {};

  onDestroy(() => {
    clearTimeout(timerMid);
    clearTimeout(timerEnd);
  });

  function flipTo(nextBook, nextSpread, d) {
    if (turning) return;
    dir = d;
    turning = true;
    RoomAudio.page();
    timerMid = setTimeout(() => {
      bookIdx = nextBook;
      spread = nextSpread;
    }, 150);
    timerEnd = setTimeout(() => {
      turning = false;
    }, 380);
  }

  function goPage(d) {
    if (turning) return;
    const next = spread + d;
    if (next < 0) {
      const nb = (bookIdx - 1 + BOOKS.length) % BOOKS.length;
      const len = buildSpreads(BOOKS[nb]).length;
      flipTo(nb, len - 1, -1);
    } else if (next >= spreads.length) {
      const nb = (bookIdx + 1) % BOOKS.length;
      flipTo(nb, 0, 1);
    } else {
      flipTo(bookIdx, next, d);
    }
  }

  function goBook(d) {
    if (turning) return;
    const nb = (bookIdx + d + BOOKS.length) % BOOKS.length;
    const len = buildSpreads(BOOKS[nb]).length;
    flipTo(nb, d > 0 ? 0 : len - 1, d);
  }

  onMount(() => {
    const k = (e) => {
      if (e.key === "ArrowRight") goPage(1);
      if (e.key === "ArrowLeft") goPage(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
</script>

<Modal {origin} {onClose} label={b.tagline} let:close>
  <div class={"book-open" + (turning ? (dir > 0 ? " turn-next" : " turn-prev") : "")} style="--c:{TONE[b.tone]}">
    <div class="page left">
      <div class="pg-inner" class:cover={current.left && current.left.type === "cover"}>
        {#key "l" + bookIdx + "-" + spread}
          <BookPage p={current.left} />
        {/key}
      </div>
    </div>
    <div class="page right">
      <div class="pg-inner">
        {#key "r" + bookIdx + "-" + spread}
          <BookPage p={current.right} />
        {/key}
      </div>
    </div>
    <button class="close" data-autofocus on:click={close} aria-label="Close">✕</button>
  </div>
  <div class="modal-bar book-bar">
    <button class="cbtn" on:click={() => goBook(-1)} aria-label="Previous book">‹ book</button>
    <button class="cbtn" on:click={() => goPage(-1)} aria-label="Previous page">‹ page</button>
    <span>{spread + 1} / {spreads.length}</span>
    <button class="cbtn" on:click={() => goPage(1)} aria-label="Next page">page ›</button>
    <button class="cbtn" on:click={() => goBook(1)} aria-label="Next book">book ›</button>
  </div>
</Modal>
