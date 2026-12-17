// SoundCloud radio — plays the artist's own public tracks through the
// official SoundCloud Widget API using a hidden iframe player.
import { writable } from "svelte/store";
import content from "../data/content.json";

export const TRACKS = content.music.tracks || [];

function shuffleIndexes(n, first = null) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (first != null && arr.length) return [first, ...arr.filter((x) => x !== first)];
  return arr;
}

let order = shuffleIndexes(TRACKS.length);
let orderPos = 0;
let current = order[0] ?? 0;

export const scRadio = writable({
  ready: false,
  loading: false,
  playing: false,
  track: current,
  position: 0,
  duration: (TRACKS[current]?.duration || 0) * 1000,
  error: "",
});

let widget = null;
let iframe = null;
let apiPromise = null;
let ready = false;
let wantPlay = false;
let muted = false;

function patch(p) {
  scRadio.update((s) => ({ ...s, ...p }));
}

function loadApi() {
  if (window.SC && window.SC.Widget) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://w.soundcloud.com/player/api.js";
    s.async = true;
    s.onload = () => (window.SC && window.SC.Widget ? resolve() : reject(new Error("SoundCloud player unavailable.")));
    s.onerror = () => reject(new Error("Could not reach SoundCloud."));
    document.head.appendChild(s);
  });
  return apiPromise;
}

async function ensureWidget() {
  if (widget) return widget;
  if (!TRACKS.length) {
    patch({ error: "No tracks configured." });
    return null;
  }
  patch({ loading: true, error: "" });
  try {
    await loadApi();
  } catch (e) {
    patch({ loading: false, error: e.message || "Could not reach SoundCloud." });
    return null;
  }
  const SC = window.SC;
  const track = TRACKS[current];
  iframe = document.createElement("iframe");
  iframe.title = "SoundCloud player";
  iframe.allow = "autoplay; encrypted-media";
  iframe.src =
    "https://w.soundcloud.com/player/?url=" + encodeURIComponent(track.url) +
    "&color=%23d6f04a&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false";
  iframe.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;border:0;";
  document.body.appendChild(iframe);
  widget = SC.Widget(iframe);

  widget.bind(SC.Widget.Events.READY, () => {
    ready = true;
    patch({ ready: true, loading: false, duration: (TRACKS[current]?.duration || 0) * 1000 });
    if (widget.getDuration) widget.getDuration((ms) => ms && patch({ duration: ms }));
    if (muted && widget.setVolume) widget.setVolume(0);
    if (wantPlay) widget.play();
  });
  widget.bind(SC.Widget.Events.PLAY, () => {
    patch({ playing: true });
    if (widget.getDuration) widget.getDuration((ms) => ms && patch({ duration: ms }));
  });
  widget.bind(SC.Widget.Events.PAUSE, () => patch({ playing: false }));
  widget.bind(SC.Widget.Events.FINISH, () => {
    if (wantPlay) nextTrack();
  });
  widget.bind(SC.Widget.Events.PLAY_PROGRESS, (e) => patch({ position: e.currentPosition || 0 }));
  widget.bind(SC.Widget.Events.ERROR, () => patch({ playing: false, error: "SoundCloud could not play this track." }));
  return widget;
}

export function startRadio() {
  wantPlay = true;
  patch({ error: "" });
  ensureWidget().then((w) => {
    if (w && ready) w.play();
  });
}

export function stopRadio() {
  wantPlay = false;
  if (widget && ready) widget.pause();
  patch({ playing: false });
}

export function toggleRadio() {
  if (wantPlay) stopRadio();
  else startRadio();
}

function switchTo(index) {
  if (!TRACKS.length) return;
  current = (index + TRACKS.length) % TRACKS.length;
  patch({ track: current, position: 0, duration: (TRACKS[current]?.duration || 0) * 1000, error: "" });
  if (!widget) {
    ensureWidget();
    return;
  }
  if (ready) {
    const url = TRACKS[current].url;
    if (widget.load) widget.load(url, { auto_play: wantPlay });
  }
}

export function nextTrack() {
  if (!TRACKS.length) return;
  orderPos = (orderPos + 1) % order.length;
  switchTo(order[orderPos]);
}

export function prevTrack() {
  if (!TRACKS.length) return;
  orderPos = (orderPos - 1 + order.length) % order.length;
  switchTo(order[orderPos]);
}

export function playTrack(index) {
  if (index < 0 || index >= TRACKS.length) return;
  order = [index, ...order.filter((x) => x !== index)];
  orderPos = 0;
  wantPlay = true;
  if (index === current) {
    patch({ error: "" });
    ensureWidget().then((w) => {
      if (w && ready) {
        if (w.seekTo) w.seekTo(0);
        w.play();
      }
    });
  } else {
    switchTo(index);
  }
}

export function shufflePlay() {
  if (!TRACKS.length) return;
  const next = shuffleIndexes(TRACKS.length)[0];
  order = shuffleIndexes(TRACKS.length, next);
  orderPos = 0;
  wantPlay = true;
  if (next === current) {
    patch({ error: "" });
    ensureWidget().then((w) => {
      if (w && ready) {
        if (w.seekTo) w.seekTo(0);
        w.play();
      }
    });
  } else {
    switchTo(next);
  }
}

export function muteRadio(m) {
  muted = !!m;
  if (widget && ready && widget.setVolume) widget.setVolume(muted ? 0 : 100);
}
