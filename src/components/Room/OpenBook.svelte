<script>
  import { openBook, selectedBook } from "../../stores/room.js";

  function close() {
    openBook.set(false);
  }
</script>

<div class="container">
  <div
    class="book-wrap"
    style="--spine-color: {$selectedBook.background_color ?? '#3a3a3a'}"
  >
    <!-- stacked page edges left -->
    <div class="page-edges page-edges-left">
      {#each Array(6) as _, i (i)}
        <div class="page-strip"></div>
      {/each}
    </div>

    <div class="open-pages">
      <!-- left page: title page -->
      <div class="page left-page">
        <div class="title-page-content">
          <p class="era">{$selectedBook.title}</p>
          <div class="title-rule"></div>
          <h2 class="tagline">{$selectedBook.tagline}</h2>
          <div class="title-ornament">&#10022;</div>
        </div>
      </div>

      <!-- spine -->
      <div class="spine">
        <div class="spine-inner"></div>
      </div>

      <!-- right page: content -->
      <div class="page right-page">
        <button class="close-btn" onclick={close} aria-label="Close">&#x2715;</button>
        <div class="content-page">
          {#each $selectedBook.points ?? [] as point, i (i)}
            <p class="point">&bull;&ensp;{point}</p>
          {/each}
        </div>
        <p class="page-number">&#9642;</p>
      </div>
    </div>

    <!-- stacked page edges right -->
    <div class="page-edges page-edges-right">
      {#each Array(6) as _, i (i)}
        <div class="page-strip"></div>
      {/each}
    </div>
  </div>

  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="backdrop" onclick={close}></div>
</div>

<style>
  .backdrop {
    position: absolute;
    inset: 0;
    background: rgba(10, 10, 10, 0.55);
    z-index: 1;
  }

  .container {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }

  /* ── outer book wrap ── */
  .book-wrap {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: stretch;
    filter:
      drop-shadow(0 20px 40px rgba(0, 0, 0, 0.55))
      drop-shadow(0 4px 10px rgba(0, 0, 0, 0.3));
  }

  /* ── stacked page edges ── */
  .page-edges {
    display: flex;
    flex-direction: column;
    gap: 1px;
    width: 7px;
    align-self: stretch;
    justify-content: space-between;
  }

  .page-edges-left {
    border-radius: 3px 0 0 3px;
    overflow: hidden;
  }

  .page-edges-right {
    border-radius: 0 3px 3px 0;
    overflow: hidden;
  }

  .page-strip {
    flex: 1;
    background: linear-gradient(
      to right,
      #e8e2d6,
      #f5f0e8
    );
    border-bottom: 0.5px solid rgba(0,0,0,0.06);
  }

  .page-edges-right .page-strip {
    background: linear-gradient(
      to left,
      #e8e2d6,
      #f5f0e8
    );
  }

  /* ── open pages wrapper ── */
  .open-pages {
    display: flex;
    width: 480px;
    height: 300px;
  }

  /* ── individual pages ── */
  .page {
    flex: 1;
    background-color: #faf6ee;
    background-image:
      url('https://www.transparenttextures.com/patterns/paper-fibers.png');
    position: relative;
    overflow: hidden;
  }

  /* subtle horizontal lines on pages */
  .page::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: repeating-linear-gradient(
      to bottom,
      transparent,
      transparent 22px,
      rgba(0,0,0,0.04) 22px,
      rgba(0,0,0,0.04) 23px
    );
    pointer-events: none;
  }

  /* left-page shadow at its right edge (near spine) */
  .left-page {
    border-radius: 0;
    box-shadow: inset -4px 0 8px rgba(0,0,0,0.08);
  }

  .right-page {
    box-shadow: inset 4px 0 8px rgba(0,0,0,0.08);
  }

  /* ── spine ── */
  .spine {
    width: 18px;
    background: var(--spine-color);
    position: relative;
    flex-shrink: 0;
    box-shadow:
      inset -3px 0 6px rgba(0,0,0,0.25),
      inset 3px 0 6px rgba(255,255,255,0.08);
  }

  .spine-inner {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to right,
      rgba(0,0,0,0.22),
      rgba(255,255,255,0.06) 40%,
      rgba(0,0,0,0.18)
    );
  }

  /* ── left page content ── */
  .title-page-content {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px 20px;
    text-align: center;
    z-index: 1;
  }

  .era {
    font-family: 'Clash Grotesk', sans-serif;
    font-size: 9px;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: rgba(0,0,0,0.38);
    margin: 0 0 10px;
  }

  .title-rule {
    width: 32px;
    height: 1px;
    background: var(--spine-color);
    opacity: 0.6;
    margin: 0 auto 10px;
  }

  .tagline {
    font-family: 'Supreme', Georgia, serif;
    font-size: 13px;
    font-weight: 800;
    color: #1a1a1a;
    line-height: 1.45;
    margin: 0 0 14px;
  }

  .title-ornament {
    font-size: 10px;
    color: var(--spine-color);
    opacity: 0.7;
  }

  /* ── right page content ── */
  .content-page {
    position: absolute;
    inset: 0;
    padding: 22px 18px 22px 14px;
    overflow-y: auto;
    z-index: 1;
  }

  .point {
    font-family: 'Supreme', Georgia, serif;
    font-size: 9px;
    line-height: 1.65;
    color: #2a2a2a;
    margin: 0 0 9px;
  }

  .page-number {
    position: absolute;
    bottom: 8px;
    right: 14px;
    font-size: 8px;
    color: rgba(0,0,0,0.25);
    margin: 0;
    z-index: 1;
  }

  /* ── close button ── */
  .close-btn {
    position: absolute;
    top: 8px;
    right: 10px;
    font-size: 9px;
    font-weight: 900;
    color: rgba(0,0,0,0.3);
    cursor: pointer;
    background: none;
    border: none;
    padding: 2px;
    line-height: 1;
    z-index: 2;
    transition: color 0.15s ease;
  }

  .close-btn:hover {
    color: rgba(0,0,0,0.65);
  }
</style>
