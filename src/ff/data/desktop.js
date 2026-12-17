import content from "./content.json";

const projectItems = Object.fromEntries(
  (content.projects || []).map((p) => [
    p.id,
    {
      type: "case",
      name: p.file || p.id,
      icon: "app",
      years: [p.years, p.status ? p.status.toUpperCase() : ""].filter(Boolean).join(" · "),
      title: p.title || p.name,
      stack: p.stack || [],
      points: p.points || [],
      links: p.links || [],
      images: p.images || [],
    },
  ])
);

const workItems = Object.fromEntries(
  (content.work || []).map((w) => [
    w.id,
    {
      type: "case",
      name: `${w.id}.role`,
      icon: "app",
      years: w.period || w.bookTitle || "",
      title: `${w.role} — ${w.company}`,
      stack: w.stack || [],
      points: [w.summary, ...(w.highlights || [])].filter(Boolean),
      links: w.links || [],
      images: w.photos || [],
    },
  ])
);

const projectIds = (content.projects || []).map((p) => p.id);
const workIds = (content.work || []).map((w) => w.id);

export const DESK_DATA = {
  email: "hello@cmonfred.wtf",
  github: "https://github.com/fredrickmakoffu",
  items: {
    welcome: { type: "note", name: "welcome.txt", icon: "text", text: ["you're inside the laptop now.", "drag icons and windows around. click to open.", "the door bottom-right takes you back to the room."] },
    projects: { type: "folder", name: "projects/", icon: "folder", children: projectIds },
    work: { type: "folder", name: "work/", icon: "folder", children: workIds },
    experiments: { type: "folder", name: "experiments/", icon: "folder", children: ["unwritten", "deepvoid", "terminal-inspired-ui", "sampulator", "daily-counter", "tokens-go-brrr", "svelte-room", "fredos", "side-quests"] },
    ...projectItems,
    ...workItems,
    fredos: { type: "note", name: "fred.os", icon: "text", text: ["you are here."] },
    "side-quests": { type: "todo", name: "side-quests.todo", icon: "text", tasks: [{ text: "start a blog", done: true }, { text: "fix all TODOs", done: false }, { text: "learn Rust", done: false }, { text: "build a game", done: false }, { text: "learn piano", done: false }] },
    player: { type: "player", name: "rata.fm", icon: "disc" },
    github: { type: "github", name: "github", icon: "grid" },
    stack: { type: "stack", name: "stack/", icon: "keys", keys: ["Laravel", "PHP", "Vue.js", "JavaScript", "Svelte", "Vite", "PWA", "HTML/CSS"] },
    hi: { type: "hi", name: "say_hi.txt", icon: "mail" },
    trash: { type: "note", name: "trash", icon: "trash", text: ["home.svelte", "deleted Oct 2026. it was fine."] },
  },
  desktop: [["projects", 0, 0], ["work", 0, 1], ["experiments", 0, 2], ["player", 1, 0], ["github", 1, 1], ["stack", 1, 2], ["hi", 2, 0], ["welcome", 2, 1], ["trash", -1, 0]],
};
