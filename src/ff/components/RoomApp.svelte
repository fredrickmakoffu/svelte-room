<script>
  import { onMount } from "svelte";
  import { ROOM_DATA as D } from "../data/room.js";
  import { RoomAudio } from "../lib/audio.js";
  import { scRadio, startRadio, stopRadio, muteRadio } from "../lib/soundcloud.js";
  import { Pixels } from "../lib/pixels.js";
  import RoomStage from "./RoomStage.svelte";
  import RoomWindow from "./RoomWindow.svelte";
  import Sign from "./Sign.svelte";
  import Frame from "./Frame.svelte";
  import Shelf from "./Shelf.svelte";
  import StickyNote from "./StickyNote.svelte";
  import Clock from "./Clock.svelte";
  import Plant from "./Plant.svelte";
  import Desk from "./Desk.svelte";
  import Lamp from "./Lamp.svelte";
  import Laptop from "./Laptop.svelte";
  import Mug from "./Mug.svelte";
  import Radio from "./Radio.svelte";
  import Guitar from "./Guitar.svelte";
  import Cat from "./Cat.svelte";
  import BookModal from "./BookModal.svelte";
  import StickyModal from "./StickyModal.svelte";
  import PhotoModal from "./PhotoModal.svelte";
  import TrackModal from "./TrackModal.svelte";
  import Desktop from "./desk/Desktop.svelte";

  const PIX = ["#1c1f14", "#d6f04a", "#c9582f"];

  function calcView() {
    const w = innerWidth, h = innerHeight, pan = w / h < 1.15;
    return { w, h, pan, s: pan ? h / 900 : Math.min((w - 32) / 1600, (h - 32) / 900) };
  }

  let dark = false;
  let night = false;
  let radio = false;
  let modal = null;
  let hint = null;
  let muted = false;
  let intro = true;
  let vw = calcView();
  let stickies = D.stickies.map((s) => ({ ...s, tasks: s.tasks.map((t) => ({ ...t })) }));
  let scene = location.hash === "#desktop" ? "desk" : "room";
  let vp;
  let hintEl;
  let holder;
  let zoom = null;
  let busy = false;

  onMount(() => {
    const r = () => (vw = calcView());
    const u = () => RoomAudio.unlock();
    const mv = (e) => {
      if (!hintEl) return;
      const left = e.clientX > innerWidth - 260;
      hintEl.style.transform = `translate(${left ? e.clientX - 16 : e.clientX + 18}px,${e.clientY + 20}px) translateX(${left ? "-100%" : "0"})`;
    };
    addEventListener("resize", r);
    addEventListener("pointerdown", u);
    addEventListener("keydown", u);
    addEventListener("pointermove", mv);
    return () => {
      removeEventListener("resize", r);
      removeEventListener("pointerdown", u);
      removeEventListener("keydown", u);
      removeEventListener("pointermove", mv);
    };
  });

  $: if (vw.pan && vp) vp.scrollLeft = (1600 * vw.s - vw.w) * 0.55;

  function open(type, e, extra) {
    const r = e.currentTarget.getBoundingClientRect();
    hint = null;
    modal = { type, origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, trigger: e.currentTarget, ...extra };
  }
  // Closing returns focus to the object that opened the modal, so keyboard and
  // screen-reader users land back on the shelf book instead of at the page top.
  function closeModal() {
    const t = modal && modal.trigger;
    modal = null;
    if (t && t.focus) t.focus({ preventScroll: true });
  }
  $: radio = $scRadio.playing;
  function toggleRadio() {
    if ($scRadio.playing) stopRadio();
    else startRadio();
  }
  function toggleTask(i, j) {
    stickies[i].tasks[j].done = !stickies[i].tasks[j].done;
    stickies = stickies;
  }

  async function enterDesk() {
    if (busy) return;
    busy = true;
    hint = null;
    intro = false;
    const scr = document.querySelector(".lap-screen"), h = holder;
    const r = scr.getBoundingClientRect(), hr = h.getBoundingClientRect();
    const k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.2, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    h.style.transformOrigin = `${cx - hr.left}px ${cy - hr.top}px`;
    RoomAudio.whirr();
    zoom = h.animate([{ transform: "none" }, { transform: `translate(${innerWidth / 2 - cx}px,${innerHeight / 2 - cy}px) scale(${k})` }], {
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 900,
      easing: "cubic-bezier(.7,0,.25,1)",
      fill: "forwards",
    });
    await zoom.finished;
    await Pixels.cover(PIX);
    scene = "desk";
    await new Promise((res) => setTimeout(res, 60));
    await Pixels.reveal();
    busy = false;
  }
  async function exitDesk() {
    if (busy) return;
    busy = true;
    RoomAudio.whirr();
    await Pixels.cover(PIX);
    scene = "room";
    if (location.hash === "#desktop") history.replaceState(null, "", location.pathname);
    await new Promise((res) => setTimeout(res, 60));
    const z = zoom;
    await Pixels.reveal();
    if (z) {
      z.reverse();
      await z.finished;
      z.cancel();
      zoom = null;
    }
    busy = false;
  }
</script>

<div class="ff-room ff-app">
  <div class={"viewport" + (vw.pan ? " pan" : "")} bind:this={vp}>
    <div bind:this={holder} class={"holder" + (vw.pan ? "" : " fit")} style="width:{1600 * vw.s}px;height:{900 * vw.s}px" data-screen-label="The.Room">
      <RoomStage scale={vw.s} {dark} {night} onHint={(h) => (hint = h)} onPoke={() => (intro = false)}>
        <RoomWindow {night} onToggle={(v) => (night = v)} />
        <Sign />
        {#each D.frames as f}<Frame {...f} onOpen={(e) => open("photo", e, { photo: f })} />{/each}
        <Shelf sections={D.sections} onOpen={(b, i, e) => open("book", e, { idx: i })} />
        {#each stickies as s, i}<StickyNote {...s} onOpen={(e) => open("sticky", e, { idx: i })} />{/each}
        <Clock /><Plant /><Desk />
        <Lamp on={dark} onToggle={(v) => (dark = v)} />
        <Laptop onOpen={enterDesk} />
        <Mug />
        <Radio playing={radio} onToggle={toggleRadio} onPick={(e) => open("tracks", e)} />
        <Guitar /><Cat />
      </RoomStage>
    </div>
  </div>
  {#if scene === "desk"}<Desktop onExit={exitDesk} {radio} setRadio={(v) => (v ? startRadio() : stopRadio())} />{/if}
  <div bind:this={hintEl} class={"hint" + (hint && !modal && scene === "room" ? " show" : "")}>{hint ?? ""}</div>
  <div class={"chip intro" + (intro ? "" : " gone")}>
    <span>{vw.pan ? "swipe to look around. tap anything, it all does something." : "everything in here does something. poke around."}</span>
    <button class="x" on:click={() => (intro = false)} aria-label="Dismiss">✕</button>
  </div>
  {#if scene === "room"}
    <button class="chip sound" on:click={() => { muted = !muted; RoomAudio.setMuted(muted); muteRadio(muted); }} aria-pressed={!muted}>{muted ? "sound off" : "sound on ♪"}</button>
  {/if}
  {#if modal && modal.type === "book"}<BookModal idx={modal.idx} origin={modal.origin} onClose={closeModal} />{/if}
  {#if modal && modal.type === "sticky"}<StickyModal idx={modal.idx} origin={modal.origin} onClose={closeModal} data={stickies} toggle={toggleTask} />{/if}
  {#if modal && modal.type === "photo"}<PhotoModal photo={modal.photo} origin={modal.origin} onClose={closeModal} />{/if}
  {#if modal && modal.type === "tracks"}<TrackModal origin={modal.origin} onClose={closeModal} />{/if}
</div>
