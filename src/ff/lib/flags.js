// Scene feature flags. A URL query wins over the build env, so any flag can be
// flipped from the address bar without rebuilding:
//   /?shadows=0 ... query override
//   VITE_SHADOWS=0 npm run build ... build-time default
const OFF = new Set(["0", "false", "off", "no"]);

function readFlag(key, envValue, fallback) {
  const query = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
  const raw = query.has(key) ? query.get(key) : envValue;
  if (raw == null || raw === "") return fallback;
  return !OFF.has(String(raw).trim().toLowerCase());
}

export const FLAGS = {
  shadows: readFlag("shadows", import.meta.env.VITE_SHADOWS, true),
};
