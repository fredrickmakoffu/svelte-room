<script>
  import { onMount } from "svelte";
  import { sfx } from "../../lib/sfx.js";
  import { scRadio, TRACKS } from "../../lib/soundcloud.js";
  import { DESK_DATA as DK } from "../../data/desktop.js";
  import DeskIcon from "./DeskIcon.svelte";
  import DeskWin from "./DeskWin.svelte";
  import FolderBody from "./FolderBody.svelte";
  import CaseBody from "./CaseBody.svelte";
  import NoteBody from "./NoteBody.svelte";
  import TodoBody from "./TodoBody.svelte";
  import PlayerBody from "./PlayerBody.svelte";
  import GithubBody from "./GithubBody.svelte";
  import StackBody from "./StackBody.svelte";
  import HiBody from "./HiBody.svelte";
  import Door from "./Door.svelte";
  import Boot from "./Boot.svelte";

  export let onExit;
  export let radio = false;
  export let setRadio;

  const SIZES = { case: 540, folder: 440, player: 380, github: 600, stack: 460, hi: 440, note: 340, todo: 360 };
  const BODIES = { folder: FolderBody, case: CaseBody, note: NoteBody, todo: TodoBody, stack: StackBody };

  let wins = [];
  let z = 10;
  let boot = true;
  let now = new Date();
  let vw = innerWidth;

  onMount(() => {
    const t = setInterval(() => (now = new Date()), 15000);
    const r = () => (vw = innerWidth);
    const k = (e) => { if (e.key === "Escape") wins = wins.slice(0, -1); };
    addEventListener("resize", r);
    addEventListener("keydown", k);
    return () => { clearInterval(t); removeEventListener("resize", r); removeEventListener("keydown", k); };
  });

  function open(id, el) {
    const it = DK.items[id];
    if (!it) return;
    sfx("bloop", 760);
    const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    const from = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    z++;
    const ex = wins.find((w) => w.id === id);
    if (ex) { wins = wins.map((w) => (w.id === id ? { ...w, z } : w)); return; }
    const width = Math.min(SIZES[it.type] || 420, innerWidth - 24);
    const n = wins.length % 6;
    const x = Math.max(12, Math.min(innerWidth - width - 12, (innerWidth - width) / 2 + (n - 2) * 30 + (innerWidth > 900 ? 80 : 0)));
    const y = Math.min(innerHeight - 260, 70 + n * 32);
    wins = [...wins, { id, x, y, z, from }];
  }

  function bootDone() {
    if (!boot) return;
    boot = false;
    open("welcome");
  }

  const focus = (id) => { z++; wins = wins.map((w) => (w.id === id ? { ...w, z } : w)); };
  const move = (id, p) => (wins = wins.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const close = (id) => (wins = wins.filter((w) => w.id !== id));
  function toggleRadio(on) {
    const want = typeof on === "boolean" ? on : !radio;
    if (want === radio) return;
    setRadio(want);
  }

  $: topId = wins.reduce((m, w) => (w.z > (m ? m.z : -1) ? w : m), null)?.id;
  $: colW = vw < 520 ? 104 : 120;
  $: rowH = vw < 520 ? 104 : 116;
  $: clock = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).toLowerCase();
</script>

<div class="ff-desk">
  <div class="dk-wall"><div class="dk-mark">FRED.OS</div></div>
  <div class="dk-menu">
    <b>fred.os</b>
    <span class="dk-menu-r">
      {#if radio}<button class="dk-menu-btn" on:click={() => toggleRadio(false)}>♪ {(TRACKS[$scRadio.track] && TRACKS[$scRadio.track].artist) || "radio"}</button>{/if}
      <span>{clock}</span>
    </span>
  </div>
  {#each DK.desktop as [id, c, r] (id)}
    <DeskIcon {id} x={c < 0 ? vw - colW * -c - 12 : 16 + c * colW} y={52 + r * rowH} onOpen={open} />
  {/each}
  {#each wins as w (w.id)}
    {@const it = DK.items[w.id]}
    <DeskWin {w} top={topId === w.id} size={SIZES[it.type] || 420} onFocus={() => focus(w.id)} onMove={(p) => move(w.id, p)} onClose={() => close(w.id)}>
      {#if it.type === "player"}
        <PlayerBody {radio} {toggleRadio} />
      {:else if it.type === "github"}
        <GithubBody />
      {:else if it.type === "hi"}
        <HiBody />
      {:else}
        <svelte:component this={BODIES[it.type]} {it} onOpen={open} />
      {/if}
    </DeskWin>
  {/each}
  <Door {onExit} />
  <div class="dk-crt" />
  {#if boot}<Boot onDone={bootDone} />{/if}
</div>
