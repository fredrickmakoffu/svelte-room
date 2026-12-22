<script>
  import { onMount, onDestroy } from "svelte";
  import Modal from "./Modal.svelte";
  import BookSheet from "./BookSheet.svelte";
  import { ROOM_DATA } from "../data/room.js";
  import { RoomAudio } from "../lib/audio.js";
  import { buildSpreads } from "../lib/book-pages.js";
  import { createTurn, stepSpring, leafAngle, leafShade, willCommit, rubber } from "../lib/flip.js";

  export let idx;
  export let origin;
  export let onClose;

  const TONE = { ink: "var(--black)", paper: "var(--white)", acid: "var(--acid)", warm: "var(--warm)" };
  const BOOKS = ROOM_DATA.sections.flatMap((s) => s.books.map((b) => ({ ...b, section: b.section || s.label })));
  const STORE = "room:book:";
  const MQ_NARROW = "(max-width: 640px)";
  const MQ_STILL = "(prefers-reduced-motion: reduce)";
  const EMPTY = { left: { type: "text", heading: "", body: "" }, right: { type: "text", heading: "", body: "" } };

  let bookIdx = idx;
  let spread = 0;
  let bookEl;
  let narrow = false;
  let still = false;

  // Discrete turn state — reactive, because it swaps which pages are mounted.
  let turning = false;
  let turnDir = 1;
  let turnFrom = null;
  let turnTo = null;
  let turnFromSpread = 0;
  let turnToSpread = 0;
  const folioNo = (s, side) => s * 2 + (side === "left" ? 1 : 2);

  // The spring + gestures live outside Svelte on purpose: one rAF loop writes
  // CSS variables on the book instead of re-rendering pages 60 times a second.
  let turn = null;
  let raf = 0;
  let lastT = 0;
  let nudgeDir = 0;
  let nudgeTimer = null;
  let jumped = false;
  let jumpTimer = null;
  let g = null; // active pointer gesture
  let rect = { left: 0, width: 1 };

  $: b = BOOKS[bookIdx] || BOOKS[0];
  $: spreads = b ? buildSpreads(b) : [];
  $: current = spreads[spread] || EMPTY;

  // What each surface shows while a sheet is in the air:
  // forward turn → left underneath is the old left, right underneath is the new
  // right, the sheet's front is the new left and its back is the old right.
  $: views =
    turning && turnFrom && turnTo
      ? turnDir > 0
        ? { left: turnFrom.left, right: turnTo.right, front: turnTo.left, back: turnFrom.right }
        : { left: turnTo.left, right: turnFrom.right, front: turnFrom.left, back: turnTo.right }
      : null;

  $: folios =
    turning && turnFrom && turnTo
      ? turnDir > 0
        ? {
            left: folioNo(turnFromSpread, "left"),
            right: folioNo(turnToSpread, "right"),
            front: folioNo(turnToSpread, "left"),
            back: folioNo(turnFromSpread, "right"),
          }
        : {
            left: folioNo(turnToSpread, "left"),
            right: folioNo(turnFromSpread, "right"),
            front: folioNo(turnFromSpread, "left"),
            back: folioNo(turnToSpread, "right"),
          }
      : null;

  $: status = `${b ? b.spine || b.bookTitle || b.title : ""} — spread ${spread + 1} of ${spreads.length}`;

  /* ---------- position ---------- */

  function loadPos(id) {
    try {
      const v = parseInt(localStorage.getItem(STORE + id) || "0", 10);
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch {
      return 0;
    }
  }

  function savePos() {
    try {
      localStorage.setItem(STORE + b.id, String(spread));
    } catch {
      /* private mode — reading position is a nicety, not state we need */
    }
  }

  /* ---------- turn targets ---------- */

  function targetFor(dir) {
    const s = spread + dir;
    if (s < 0 || s >= spreads.length) {
      // Nothing to turn to: a short peel that springs back, so the edge of the
      // book feels like an edge instead of a dead button.
      return { bookIdx, spread, page: current, peel: true };
    }
    return { bookIdx, spread: s, page: spreads[s], peel: false };
  }

  function targetForBook(dir) {
    const nb = bookIdx + dir;
    if (nb < 0 || nb >= BOOKS.length) return null;
    const list = buildSpreads(BOOKS[nb]);
    const s = dir > 0 ? 0 : Math.max(0, list.length - 1);
    return { bookIdx: nb, spread: s, page: list[s], peel: false };
  }

  /* ---------- spring ---------- */

  function beginTurn(to, dir, p = 0, v = 0) {
    if (!to) return null;
    stopAnim();
    turnDir = dir;
    turnFromSpread = spread;
    turnToSpread = to.spread;
    turnFrom = current;
    turnTo = to.page;
    turning = true;
    turn = createTurn({ dir, from: current, to, p, v });
    paint();
    return turn;
  }

  function settle(target, v = 0) {
    if (!turn) return;
    turn.target = target;
    turn.v = v;
    turn.done = false;
    if (still) return finish(target === 1);
    lastT = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!turn) return;
    stepSpring(turn, (now - lastT) / 1000);
    lastT = now;
    paint();
    if (turn.done) return finish(turn.target === 1);
    raf = requestAnimationFrame(tick);
  }

  function stopAnim() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function finish(commit) {
    stopAnim();
    const to = turn && turn.to;
    if (commit && to && !to.peel) {
      bookIdx = to.bookIdx;
      spread = to.spread;
      savePos();
    }
    turning = false;
    turn = null;
    turnFrom = null;
    turnTo = null;
    paintIdle();
    resetScroll();
  }

  // Write the turn progress into CSS variables. The whole flip — sheet angle,
  // lift, shading, cast shadow, mobile slide — is derived from these in CSS.
  function paint() {
    if (!bookEl || !turn) return;
    const p = Math.max(-0.06, Math.min(1.06, turn.p));
    bookEl.style.setProperty("--p", p.toFixed(4));
    bookEl.style.setProperty("--deg", leafAngle(turn.dir, p).toFixed(2));
    bookEl.style.setProperty("--shade", leafShade(turn.dir, p).toFixed(3));
    bookEl.style.setProperty("--cast", narrow ? "0" : leafShade(turn.dir, p).toFixed(3));
  }

  function paintIdle() {
    if (!bookEl) return;
    bookEl.style.setProperty("--p", "0");
    bookEl.style.setProperty("--deg", "0");
    bookEl.style.setProperty("--shade", "0");
    bookEl.style.setProperty("--cast", "0");
  }

  /* ---------- navigation ---------- */

  // Anything already in the air lands first, so a second tap or key press reads
  // as "next" instead of being swallowed while the sheet is still travelling.
  function landInFlight() {
    if (turn) finish(turn.target === 1 && !(turn.to && turn.to.peel));
  }

  function goPage(dir) {
    if (!spreads.length) return;
    landInFlight();
    const to = targetFor(dir);
    if (to.peel) return nudge(dir);
    RoomAudio.page();
    beginTurn(to, dir);
    settle(1);
  }

  function goBook(dir) {
    landInFlight();
    const to = targetForBook(dir);
    if (!to) return nudge(dir);
    RoomAudio.page();
    beginTurn(to, dir);
    settle(1);
  }

  function jumpTo(i) {
    const next = Math.max(0, Math.min(spreads.length - 1, i));
    if (next === spread && !turn) return;
    stopAnim();
    turning = false;
    turn = null;
    turnFrom = null;
    turnTo = null;
    paintIdle();
    spread = next;
    savePos();
    resetScroll();
    jumped = true;
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(() => (jumped = false), 240);
  }

  function nudge(dir) {
    nudgeDir = dir;
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => (nudgeDir = 0), 420);
  }

  function resetScroll() {
    if (!bookEl) return;
    bookEl.querySelectorAll(".pg-scroll, .book-flow").forEach((el) => (el.scrollTop = 0));
  }

  // Scroll the content under the eye before turning the page: if a page has
  // more to read, arrows and space read it instead of skipping it.
  function scrollPage(dir, px) {
    if (!bookEl) return false;
    const sel = narrow ? ".book-flow" : ".page .pg-scroll";
    const panes = [...bookEl.querySelectorAll(sel)];
    for (const el of panes) {
      if (el.scrollHeight <= el.clientHeight + 4) continue;
      const before = el.scrollTop;
      el.scrollTop = before + dir * px;
      if (Math.abs(el.scrollTop - before) > 1) return true;
    }
    return false;
  }

  /* ---------- pointer ---------- */

  function onDown(e) {
    if (e.button > 0 || !bookEl) return;
    const t = e.target;
    if (t && t.closest && t.closest("a, button")) return;
    const r = bookEl.getBoundingClientRect();
    rect = { left: r.left, width: Math.max(1, r.width) };
    g = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      touch: e.pointerType !== "mouse",
      active: true,
      locked: false,
      moved: false,
      dir: 0,
      target: null,
      startP: 0,
      p: 0,
      v: 0,
      lp: 0,
      lt: 0,
    };
  }

  function onMove(e) {
    if (!g || !g.active || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0;
    const dy = e.clientY - g.y0;
    if (!g.locked) {
      if (Math.hypot(dx, dy) < 8) return;
      if (!g.touch) return (g.active = false); // mouse drags select text
      if (Math.abs(dy) > Math.abs(dx) && !turn) return (g.active = false); // vertical scroll
      g.locked = true;
      g.moved = true;
      if (turn) {
        // Grab a sheet that is already in the air and keep turning it.
        g.dir = turn.dir;
        g.startP = turn.p;
        stopAnim();
      } else {
        g.dir = dx < 0 ? 1 : -1; // left = forward, right = back
        g.startP = 0;
        if (!beginTurn(targetFor(g.dir), g.dir, 0, 0)) return (g.active = false);
      }
      g.lp = g.startP;
      g.lt = performance.now();
    }
    const span = Math.max(140, (narrow ? rect.width : rect.width / 2) * 0.9);
    const raw = g.startP + (g.dir > 0 ? -dx : dx) / span;
    const p = raw > 1 ? rubber(raw) : Math.max(0, raw);
    const now = performance.now();
    const dt = Math.max(8, now - (g.lt || now));
    g.v = Math.max(-6, Math.min(6, 0.65 * ((p - g.lp) / (dt / 1000)) + 0.35 * g.v));
    g.lp = p;
    g.lt = now;
    g.p = p;
    if (turn) {
      turn.p = p;
      turn.v = 0;
      paint();
    }
  }

  function onUp(e) {
    if (!g || e.pointerId !== g.id) return;
    const gest = g;
    g = null;
    if (!gest.active) return;
    if (!gest.moved) return onTap(e);
    if (!gest.locked || !turn) return;
    const stale = performance.now() - gest.lt > 110;
    const v = stale ? 0 : gest.v;
    const peel = !!(turn.to && turn.to.peel);
    settle(!peel && willCommit(gest.p, v) ? 1 : 0, v);
  }

  function onCancel(e) {
    if (g && e.pointerId === g.id) {
      const had = g.moved;
      g = null;
      if (had && turn) settle(0, 0);
    }
  }

  function onTap(e) {
    if (typeof window !== "undefined" && window.getSelection && String(window.getSelection()).trim()) return;
    const x = (e.clientX - rect.left) / rect.width;
    const dir = narrow ? (x < 0.3 ? -1 : x > 0.7 ? 1 : 0) : x < 0.5 ? -1 : 1;
    if (dir) goPage(dir);
  }

  /* ---------- keyboard ---------- */

  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target && e.target.closest ? e.target : null;
    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        e.preventDefault();
        goPage(1);
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        goPage(-1);
        break;
      case "ArrowDown":
        if (scrollPage(1, 72)) e.preventDefault();
        break;
      case "ArrowUp":
        if (scrollPage(-1, 72)) e.preventDefault();
        break;
      case " ":
      case "Spacebar":
        if (tag && tag.closest("button, a")) return;
        e.preventDefault();
        if (!scrollPage(e.shiftKey ? -1 : 1, (narrow ? 320 : 260) * (e.shiftKey ? -1 : 1))) {
          if (e.shiftKey) goPage(-1);
          else goPage(1);
        }
        break;
      case "[":
        goBook(-1);
        break;
      case "]":
        goBook(1);
        break;
      case "Home":
        e.preventDefault();
        jumpTo(0);
        break;
      case "End":
        e.preventDefault();
        jumpTo(spreads.length - 1);
        break;
    }
  }

  /* ---------- lifecycle ---------- */

  onMount(() => {
    const mqN = matchMedia(MQ_NARROW);
    const mqS = matchMedia(MQ_STILL);
    narrow = mqN.matches;
    still = mqS.matches;
    const onN = () => (narrow = mqN.matches);
    const onS = () => (still = mqS.matches);
    mqN.addEventListener("change", onN);
    mqS.addEventListener("change", onS);

    paintIdle();
    spread = Math.min(loadPos(b.id), Math.max(0, spreads.length - 1));
    window.addEventListener("keydown", onKey);
    return () => {
      mqN.removeEventListener("change", onN);
      mqS.removeEventListener("change", onS);
      window.removeEventListener("keydown", onKey);
    };
  });

  onDestroy(() => {
    stopAnim();
    clearTimeout(nudgeTimer);
    clearTimeout(jumpTimer);
  });
</script>

<Modal {origin} {onClose} label={b.tagline || b.title} let:close>
  <div class="book-modal" style="--c:{TONE[b.tone]}">
    <div class="book-cover">
      <div class="book-pages-stack">
        <div
          class="book-open"
          class:turning
          class:narrow
          class:dir-next={turnDir > 0}
          class:dir-prev={turnDir < 0}
          class:jumped
          bind:this={bookEl}
          tabindex="-1"
          data-autofocus
          on:pointerdown={onDown}
          on:pointermove={onMove}
          on:pointerup={onUp}
          on:pointercancel={onCancel}
        >
          <div class="bookmark-ribbon" aria-hidden="true" />
          {#if narrow}
            {#if turning && turnFrom && turnTo}
              <div class="book-flow flow-under">
                <BookSheet p={turnFrom.left} side="left" pageNo={folioNo(turnFromSpread, "left")} />
                <BookSheet p={turnFrom.right} side="right" pageNo={folioNo(turnFromSpread, "right")} />
              </div>
              <div class="book-flow flow-in">
                <BookSheet p={turnTo.left} side="left" pageNo={folioNo(turnToSpread, "left")} />
                <BookSheet p={turnTo.right} side="right" pageNo={folioNo(turnToSpread, "right")} />
              </div>
            {:else}
              <div class="book-flow">
                <BookSheet p={current.left} side="left" pageNo={folioNo(spread, "left")} />
                <BookSheet p={current.right} side="right" pageNo={folioNo(spread, "right")} />
              </div>
            {/if}
          {:else}
            <BookSheet p={views ? views.left : current.left} side="left" pageNo={views && folios ? folios.left : folioNo(spread, "left")} />
            <BookSheet p={views ? views.right : current.right} side="right" pageNo={views && folios ? folios.right : folioNo(spread, "right")} />
            {#if views}
              <div class="book-leaf">
                <div class="book-leaf-face front"><BookSheet p={views.front} side="left" pageNo={folios ? folios.front : null} /></div>
                <div class="book-leaf-face back"><BookSheet p={views.back} side="right" pageNo={folios ? folios.back : null} /></div>
              </div>
            {/if}
          {/if}
          <button class="close" on:click={close} aria-label="Close book">✕</button>
        </div>
      </div>
    </div>

    <span class="sr-only" aria-live="polite">{status}</span>
  </div>
</Modal>
