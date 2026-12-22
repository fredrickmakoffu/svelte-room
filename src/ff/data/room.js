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

function toWorkBook(w) {
  return {
    id: w.id,
    kind: "work",
    section: "Work",
    title: w.bookTitle || w.years || "",
    bookTitle: w.bookTitle || w.years || "",
    tagline: w.tagline || w.role || "",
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
  };
}

const workById = Object.fromEntries((content.work || []).map((w) => [w.id, w]));

// Inshaka going forward (newest → Inshaka), then earlier jobs after the bookend.
const WORK_FORWARD = ["sunculture", "solutech", "mpost", "inshaka"];
const WORK_EARLIER = ["copycat", "citam", "lamu"];

const workForward = WORK_FORWARD.map((id) => workById[id])
  .filter(Boolean)
  .map(toWorkBook);
const workEarlier = WORK_EARLIER.map((id) => workById[id])
  .filter(Boolean)
  .map((w) => ({ ...toWorkBook(w), section: "Earlier" }));

export const ROOM_DATA = {
  sections: [
    { label: "Work", books: workForward },
    { label: "Earlier", books: workEarlier },
  ],
  // Projects sit on sticky notes (see content.stickies), not the shelf.
  stickies: (content.stickies || []).map((s) => ({ ...s })),
  frames: photos,
};
