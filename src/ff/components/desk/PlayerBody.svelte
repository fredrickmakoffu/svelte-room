<script>
  import { scRadio, TRACKS, nextTrack, prevTrack, playTrack, shufflePlay } from "../../lib/soundcloud.js";

  export let radio = false;
  export let toggleRadio;

  let showList = false;
  $: t = TRACKS[$scRadio.track] || { title: "no track", artist: "", url: "" };
  $: dur = $scRadio.duration || (t.duration || 0) * 1000;
  $: pos = Math.min($scRadio.position || 0, dur || 1);
  $: pct = dur ? Math.round((pos / dur) * 100) : 0;
  const fmt = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
</script>

<div class={"dk-player" + (radio ? " on" : "")}>
  <div class="dk-disc"><i /></div>
  <div class="dk-pl-r">
    <div class="dk-now">{radio ? "now playing" : $scRadio.loading ? "tuning in…" : "paused"}</div>
    <div class="dk-track">{t.title}</div>
    <div class="dk-small">{t.artist} · SoundCloud</div>
    <div class="dk-eq">{#each Array(14) as _, i}<i style="animation-delay:{i * -0.11}s" />{/each}</div>
    <div class="dk-progress" aria-hidden="true"><i style="width:{pct}%"></i></div>
    <div class="dk-small">{fmt(pos)} / {fmt(dur)}</div>
    <div class="dk-actions">
      <button class="dk-btn" on:click={prevTrack} aria-label="Previous track">‹ prev</button>
      <button class="dk-btn primary" on:click={() => toggleRadio()}>{radio ? "❚❚ pause" : "▶ play"}</button>
      <button class="dk-btn" on:click={nextTrack} aria-label="Next track">next ›</button>
    </div>
    <div class="dk-actions">
      <button class="dk-btn" on:click={() => (showList = !showList)} aria-expanded={showList}>♫ tracks ({TRACKS.length})</button>
      <button class="dk-btn" on:click={() => shufflePlay()}>⤨ shuffle</button>
    </div>
    {#if showList}
      <div class="dk-tracklist">
        {#each TRACKS as tr, i (tr.id)}
          <button class={"dk-tr" + ($scRadio.track === i ? " now" : "")} on:click={() => playTrack(i)}>
            <span>{tr.title}</span>
            <small>{tr.artist}</small>
          </button>
        {/each}
      </div>
    {/if}
    {#if $scRadio.error}<p class="dk-small" role="alert">{$scRadio.error}</p>{/if}
    <p class="dk-small">streaming from SoundCloud · <a href={t.url} target="_blank" rel="noreferrer" style="text-decoration:underline">open ↗</a></p>
  </div>
</div>
