<script>
  import { onMount } from "svelte";
  import { DESK_DATA as DK } from "../../data/desktop.js";
  import content from "../../data/content.json";

  const fallback = content.desktop.github.featuredRepos || [];
  let repos = fallback;
  let state = "loading";

  onMount(async () => {
    try {
      const res = await fetch("https://api.github.com/users/fredrickmakoffu/repos?per_page=100&sort=pushed", {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) throw new Error("github " + res.status);
      const data = await res.json();
      repos = data
        .filter((r) => !r.fork)
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
        .slice(0, 8)
        .map((r) => ({
          name: r.name,
          url: r.html_url,
          language: r.language,
          pushed_at: r.pushed_at,
          description: r.description || "",
        }));
      state = "live";
    } catch {
      state = "fallback";
    }
  });
</script>

<div class="dk-gh">
  <div class="dk-gh-head">
    <b>public repos</b>
    <span class="dk-small">{state === "loading" ? "loading…" : state === "live" ? "live from GitHub" : "curated"}</span>
  </div>
  <div class="dk-gh-list">
    {#each repos as r}
      <a class="dk-gh-row" href={r.url} target="_blank" rel="noreferrer">
        <span class="dk-gh-top">
          <span class="dk-gh-name">{r.name}</span>
          <span class="dk-gh-meta">{r.language || "—"} · {String(r.pushed_at || "").slice(0, 10)}</span>
        </span>
        {#if r.description}<span class="dk-gh-desc">{r.description}</span>{/if}
      </a>
    {/each}
  </div>
  <div class="dk-gh-f">
    <span class="dk-small">recent public work, most recently pushed first.</span>
    <a class="dk-btn" href={DK.github} target="_blank" rel="noreferrer">github ↗</a>
  </div>
</div>
