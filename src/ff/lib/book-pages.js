// Turns a book's content into a list of two-page spreads so no page becomes a wall of text.
function chunkText(text, maxWords = 62) {
  const clean = (text || "").trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const chunks = [];
  let cur = [];
  let words = 0;
  const flush = () => {
    if (cur.length) {
      chunks.push(cur.join(" "));
      cur = [];
      words = 0;
    }
  };
  for (const s of sentences) {
    const w = s.split(/\s+/).filter(Boolean);
    if (w.length > maxWords) {
      flush();
      for (let i = 0; i < w.length; i += maxWords) {
        chunks.push(w.slice(i, i + maxWords).join(" "));
      }
      continue;
    }
    if (words + w.length > maxWords && cur.length) flush();
    cur.push(s);
    words += w.length;
  }
  flush();
  return chunks;
}

function pairPages(pages) {
  const spreads = [];
  for (let i = 0; i < pages.length; i += 2) {
    spreads.push({ left: pages[i], right: pages[i + 1] || { type: "text", heading: "", body: "" } });
  }
  return spreads;
}

function bulletPages(heading, items, perPage = 3) {
  const pages = [];
  const list = items || [];
  for (let i = 0; i < list.length; i += perPage) {
    pages.push({
      type: "bullets",
      heading: i === 0 ? heading : heading + ", continued",
      items: list.slice(i, i + perPage),
    });
  }
  return pages;
}

export function buildSpreads(b) {
  const stack = b.stack || [];
  const links = (b.links || []).filter((l) => l && l.href);
  const spreads = [];

  if (b.kind === "work") {
    const hl = b.highlights || b.points || [];
    spreads.push({
      left: {
        type: "cover",
        kicker: b.section || "Work",
        date: b.bookTitle || b.title || "",
        title: b.tagline || b.role || "",
        subtitle: b.location || b.company || "",
        status: b.status || "",
        meta: [b.employmentType, b.mode].filter(Boolean),
        period: b.period || "",
        note: b.roleNote || "",
      },
      right: { type: "text", heading: "Summary", body: b.summary || "", stack, links, highlights: hl.slice(0, 3) },
    });

    const story = [];
    [
      ["What I did", b.whatIDid || b.summary],
      ["How it felt", b.howItFelt],
      ["What I learned", b.whatILearned],
      ["How it changed me", b.howItChangedMe],
    ].forEach(([label, body]) => {
      const chunks = chunkText(body || "", 62);
      chunks.forEach((ch, idx) => {
        story.push({ type: "text", heading: idx === 0 ? label : label + ", continued", body: ch });
      });
    });
    if (story.length) spreads.push(...pairPages(story));

    if (hl.length > 3) spreads.push(...pairPages(bulletPages("Highlights, continued", hl.slice(3), 3)));
  } else {
    spreads.push({
      left: {
        type: "cover",
        kicker: b.section || "Projects",
        date: b.bookTitle || b.title || b.years || "",
        title: b.tagline || b.title || b.name || "",
        subtitle: "",
        status: b.status || "",
        meta: [],
      },
      right: { type: "text", heading: "Summary", body: b.summary || "", stack, links },
    });
    const items = b.points || [];
    if (items.length) spreads.push(...pairPages(bulletPages("Notes", items, 3)));
    const imgs = b.images || [];
    if (imgs.length) {
      const half = Math.ceil(imgs.length / 2);
      spreads.push({
        left: { type: "images", heading: "Screenshots", images: imgs.slice(0, half) },
        right: { type: "images", heading: half < imgs.length ? "Screenshots, continued" : "", images: imgs.slice(half) },
      });
    }
  }

  if (!spreads.length) {
    spreads.push({
      left: { type: "cover", kicker: b.section || "", date: b.title || "", title: b.tagline || "" },
      right: { type: "text", heading: "", body: "" },
    });
  }
  return spreads;
}
