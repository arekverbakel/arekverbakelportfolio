import { useEffect } from "react";

// De header heeft geen achtergrond. Dit kijkt een paar keer per seconde wat
// eronder ligt en zet data-tone op elke tekstregel en op de knop:
//   ""       = gewone pagina
//   "licht"  = lichte foto of grijs vlak
//   "donker" = zwart blok of donkere foto
const EVERY = 140; // ms tussen twee keer kijken
const DARK = 135; // helderheid (0-255) waaronder iets donker is
const SIZE = 24; // foto's worden zo klein bekeken, dat is genoeg

const light = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const photos = new WeakMap();
let ctx;

/** Helderheid van foto, video of canvas op punt x,y (null = niet te zien). */
function mediaLight(el, x, y) {
  const w = el.naturalWidth || el.videoWidth || el.width;
  const h = el.naturalHeight || el.videoHeight || el.height;
  if (!w || !h || (el.tagName === "VIDEO" && el.readyState < 2)) return null;

  const key = el.currentSrc || el.src;
  let saved = photos.get(el);
  const still = el.tagName === "IMG";
  // foto's één keer uitlezen, bewegend beeld hooguit elke halve seconde
  if (!saved || saved.key !== key || (!still && performance.now() - saved.at > 500)) {
    try {
      ctx = ctx || Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE })
        .getContext("2d", { willReadFrequently: true });
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(el, 0, 0, SIZE, SIZE);
      saved = { key, at: performance.now(), data: ctx.getImageData(0, 0, SIZE, SIZE).data };
      photos.set(el, saved);
    } catch {
      return null;
    }
  }

  // punt op het scherm -> punt in de foto (object-fit: cover, gecentreerd)
  const box = el.getBoundingClientRect();
  const scale = Math.max(box.width / w, box.height / h);
  const u = 0.5 + (x - box.left - box.width / 2) / (w * scale);
  const v = 0.5 + (y - box.top - box.height / 2) / (h * scale);
  const at = (n) => Math.min(SIZE - 1, Math.max(0, Math.floor(n * SIZE)));
  const i = (at(v) * SIZE + at(u)) * 4;
  if (saved.data[i + 3] < 128) return null;
  return light(saved.data[i], saved.data[i + 1], saved.data[i + 2]);
}

/** Helderheid onder een punt; null = de gewone pagina. */
function lightAt(x, y, header) {
  // de showreel is niet aanklikbaar en wordt hieronder dus overgeslagen
  for (const video of document.querySelectorAll("main video")) {
    const b = video.getBoundingClientRect();
    if (b.width && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) {
      const value = mediaLight(video, x, y);
      if (value !== null) return value;
    }
  }
  for (const el of document.elementsFromPoint(x, y)) {
    if (header.contains(el)) continue;
    if (el === document.body || el === document.documentElement) return null;
    if (/^(IMG|VIDEO|CANVAS)$/.test(el.tagName)) {
      const value = mediaLight(el, x, y);
      if (value !== null) return value;
    }
    const c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
    if (c && (c.length < 4 || +c[3] > 0.5)) {
      const page = getComputedStyle(document.body).backgroundColor;
      if (getComputedStyle(el).backgroundColor === page) return null;
      return light(+c[0], +c[1], +c[2]);
    }
  }
  return null;
}

export default function useHeaderTone(ref) {
  useEffect(() => {
    const look = () => {
      const inner = ref.current;
      if (!inner || document.hidden) return;
      const header = inner.parentElement;
      // eerst alles meten, dan pas kleuren zetten
      const items = [...inner.querySelectorAll("p, button")];
      const tones = items.map((item) => {
        const box = item.getBoundingClientRect();
        if (!box.width) return null;
        const found = [0.1, 0.5, 0.9].map((p) =>
          lightAt(box.left + box.width * p, box.top + box.height / 2, header)
        );
        const seen = found.filter((n) => n !== null);
        if (seen.length < 2) return "";
        const mean = seen.reduce((a, b) => a + b, 0) / seen.length;
        // iets ruimte, anders knippert hij boven bewegend beeld
        return mean < DARK + (item.dataset.tone === "donker" ? 20 : 0) ? "donker" : "licht";
      });
      tones.forEach((tone, i) => {
        const item = items[i];
        if (tone !== null && item.dataset.tone !== tone) item.dataset.tone = tone;
      });
    };
    look();
    const timer = setInterval(look, EVERY);
    return () => clearInterval(timer);
  }, [ref]);
}
