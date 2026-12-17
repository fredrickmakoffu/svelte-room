// Room content. Work/project/story data lives in content.json; photos are wired from it.
import content from "./content.json";
import whirlpoolThumb from "../../assets/images/unwritten/whirlpool-thumb.webp";
import whirlpoolFull from "../../assets/images/unwritten/whirlpool.webp";
import dissolvingThumb from "../../assets/images/unwritten/dissolving-field-thumb.webp";
import dissolvingFull from "../../assets/images/unwritten/dissolving-field.webp";
import parchmentThumb from "../../assets/images/unwritten/parchment-wave-thumb.webp";
import parchmentFull from "../../assets/images/unwritten/parchment-wave.webp";

const PHOTO_ASSETS = {
  "whirlpool-thumb.webp": whirlpoolThumb,
  "whirlpool.webp": whirlpoolFull,
  "dissolving-field-thumb.webp": dissolvingThumb,
  "dissolving-field.webp": dissolvingFull,
  "parchment-wave-thumb.webp": parchmentThumb,
  "parchment-wave.webp": parchmentFull,
};

const photos = content.photos.map((p) => ({
  ...p,
  src: PHOTO_ASSETS[p.src] || p.src,
  full: PHOTO_ASSETS[p.full] || p.full,
}));

const workBooks = (content.work || []).map((w) => ({
  id: w.id,
  kind: "work",
  section: "Work",
  title: w.bookTitle || w.years || "",
  bookTitle: w.bookTitle || w.years || "",
  tagline: w.role || w.tagline || "",
  spine: w.spine || w.company || w.role,
  role: w.role,
  company: w.company,
  summary: w.summary || "",
  whatIDid: w.whatIDid || "",
  howItFelt: w.howItFelt || "",
  whatILearned: w.whatILearned || "",
  howItChangedMe: w.howItChangedMe || "",
  highlights: w.highlights || [],
  points: w.highlights || [],
  stack: w.stack || [],
  links: w.links || [],
  period: w.period || "",
  employmentType: w.employmentType || "",
  mode: w.mode || "",
  location: w.location || "",
  roleNote: w.roleNote || "",
  status: "",
  tone: (w.book && w.book.tone) || "ink",
  w: (w.book && w.book.w) || 52,
  h: (w.book && w.book.h) || 170,
}));

// Curated shelf: 7 work books + 4 featured projects keep the shelf inside the room.
const FEATURED_PROJECTS = ["daily-counter", "deepvoid", "tokens-go-brrr", "unwritten"];
const projectBooks = FEATURED_PROJECTS
  .map((id) => (content.projects || []).find((p) => p.id === id))
  .filter(Boolean)
  .map((p) => ({
    id: p.id,
    kind: "project",
    section: "Projects",
    title: p.years || "",
    bookTitle: p.years || "",
    tagline: p.title || p.name,
    spine: p.spine || p.name,
    summary: p.summary || "",
    points: p.points || [],
    images: p.images || [],
    links: p.links || [],
    stack: p.stack || [],
    status: p.status || "",
    tone: p.tone || "ink",
    w: p.w || 52,
    h: p.h || 170,
  }));

export const ROOM_DATA = {
  sections: [
    { label: "Work", books: workBooks },
    { label: "Projects", books: projectBooks },
  ],
  stickies: (content.stickies || []).map((s) => ({ ...s })),
  frames: photos,
};
