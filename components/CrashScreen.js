"use client";

import { useEffect, useRef } from "react";

/**
 * Computercrash over het blauwe crash-scherm (projectkaart "Meer binnenkort").
 * Alles wordt getekend met de echte pixels van het plaatje: 320 x 180 blokjes,
 * zeven kleuren. Ook de grote 404 is uit het plaatje zelf gehaald.
 *
 * Verloop: rustig → storing loopt op → crash → 404 → zwart, start opnieuw op.
 * Tijden aanpassen? Hieronder, in beeldjes (15 beeldjes = 1 seconde).
 * Draait alleen als de kaart in beeld is.
 */
const FPS = 15;
const CALM = 36;
const BUILD = 14;
const CRASH = 14;
const FOUT = 24;
const REBOOT = 14;
const TOTAL = CALM + BUILD + CRASH + FOUT + REBOOT;

const W = 320;
const H = 199; // verhouding van de kaart
const IMG_H = 180;
const TOP = 9; // plaatje staat in het midden
const SHARP = 3; // elk blokje = 3 echte pixels, blijft scherp op een telefoon

const COLORS = [
  [0, 0, 0],
  [0, 0, 130],
  [0, 0, 255],
  [0, 255, 255],
  [255, 0, 255],
  [255, 255, 0],
  [255, 255, 255],
];
const [BLACK, NAVY, BLUE, CYAN, MAGENTA, , WHITE] = [0, 1, 2, 3, 4, 5, 6];

const rnd = (n) => Math.floor(Math.random() * n);
const between = (a, b) => a + rnd(b - a + 1);

// Plaatje → raster met kleurnummers. Eén keer, voor alle kaarten samen.
const cache = {};
function loadPixels(src) {
  cache[src] ??= new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      const step = c.width / W;
      const out = new Uint8Array(W * H).fill(BLUE);
      for (let y = 0; y < IMG_H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (Math.floor((y + 0.5) * step) * c.width + Math.floor((x + 0.5) * step)) * 4;
          let best = 0;
          let dist = Infinity;
          COLORS.forEach((k, n) => {
            const e = Math.abs(k[0] - d[i]) + Math.abs(k[1] - d[i + 1]) + Math.abs(k[2] - d[i + 2]);
            if (e < dist) [dist, best] = [e, n];
          });
          out[(y + TOP) * W + x] = best;
        }
      }
      resolve(out);
    };
    img.onerror = reject;
    img.src = src;
  });
  return cache[src];
}

function createCrash(base) {
  const out = new Uint8Array(W * H);
  const copy = new Uint8Array(W * H);
  let slices = [];
  let blocks = [];
  let order = [];

  const isLetter = (x, y) => base[(y + TOP) * W + x] !== WHITE; // witte balk: letters zijn blauw
  const rect = (x, y, w, h, color) => {
    for (let r = Math.max(0, y); r < Math.min(H, y + h); r++) {
      out.fill(color, r * W + Math.min(W, Math.max(0, x)), r * W + Math.max(0, Math.min(W, x + w)));
    }
  };

  // Stroken die opzij schieten, met cyaan en magenta erlangs
  const tear = (count, maxShift, maxH, split) => {
    copy.set(out);
    for (let i = 0; i < count; i++) {
      const y0 = rnd(H);
      const y1 = Math.min(H, y0 + between(2, maxH));
      const shift = between(-maxShift, maxShift);
      for (let y = y0; y < y1; y++) {
        for (let x = 0; x < W; x++) {
          const at = (n) => copy[y * W + ((x - shift + n + W * 4) % W)];
          let v = at(0);
          if (split && v !== WHITE) {
            if (at(split) === WHITE) v = CYAN;
            else if (at(-split) === WHITE) v = MAGENTA;
          }
          out[y * W + x] = v;
        }
      }
    }
  };

  // Kapot geheugen: gekleurde blokjes in dezelfde stijl als onderin het plaatje
  const noise = (rows, fromY, density) => {
    for (let i = 0; i < rows; i++) {
      const y = fromY + rnd(Math.max(1, Math.floor((H - fromY) / 4))) * 4;
      let x = rnd(W / 2) * 2;
      for (let n = 0; n < density; n++) {
        const color = [BLACK, NAVY, CYAN, CYAN, MAGENTA, 5, WHITE][rnd(7)];
        rect(x, y + rnd(2) * 2, between(1, 5) * 2, 2, color);
        x += between(1, 7) * 2;
      }
    }
  };

  // Vergroot een stuk van het plaatje over het beeld heen
  const zoomed = (sx, sy, sw, sh, dx, dy, scale, color, test) => {
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if (test(sx + x, sy + y)) rect(dx + x * scale, dy + y * scale, scale, scale, color);
      }
    }
  };

  const white = (x, y) => base[(y + TOP) * W + x] === WHITE;
  const sad = (dx, dy, scale, color) => zoomed(18, 38, 56, 56, dx, dy, scale, color, white);
  // één blokje dikker gemaakt, zodat hij van ver leesbaar is
  const big404 = (dx, dy, color) =>
    zoomed(271, 15, 25, 9, dx, dy, 11, color, (x, y) => (x < 296 && isLetter(x, y)) || (x > 271 && isLetter(x - 1, y)));

  return (tick) => {
    let t = tick % TOTAL;
    out.set(base);

    // 1. Rustig: cursor knippert, blokjes onderin leven, af en toe een tikje
    if (t < CALM) {
      if (t % 14 < 7) rect(282, 149 + TOP, 8, 11, BLUE);
      noise(1, 166 + TOP, 6);
      if (t % 12 > 9) tear(2, 5, 7, 2);
      return out;
    }
    t -= CALM;

    // 2. Storing loopt op, van onder naar boven
    if (t < BUILD) {
      const p = (t + 1) / BUILD;
      noise(Math.ceil(p * 16), Math.floor(H * (0.85 - p * 0.75)), 10);
      tear(Math.ceil(2 + p * 9), Math.ceil(6 + p * 34), 16, 3);
      return out;
    }
    t -= BUILD;

    // 3. Crash: het beeld valt uit elkaar en blijft hangen
    if (t < CRASH) {
      if (t % 5 === 0) {
        // niet vaker dan 3x per seconde en weinig wit: anders wordt het stroboscoop
        slices = Array.from({ length: 5 }, () => [between(-60, 200), between(-20, 120), between(1, 3), [NAVY, CYAN, NAVY, BLACK][rnd(4)]]);
        blocks = Array.from({ length: 7 }, () => [rnd(W), rnd(H), between(20, 130), between(3, 14), [BLACK, NAVY, CYAN, MAGENTA, BLACK][rnd(5)]]);
      }
      slices.forEach(([x, y, s, c]) => sad(x, y, s, c));
      blocks.forEach(([x, y, w, h, c]) => rect(x, y, w, h, c));
      noise(18, 0, 12);
      tear(14, 90, 24, 4);
      // onderste beeldregels blijven plakken en lopen uit
      const from = H - Math.floor(((t + 1) / CRASH) * H * 0.55);
      for (let y = from; y < H; y++) {
        for (let x = 0; x < W; x++) if ((x >> 2) % 3) out[y * W + x] = out[(from - 1) * W + x];
      }
      return out;
    }
    t -= CRASH;

    // 4. 404: groot, met de foutcode als lopend behang
    if (t < FOUT) {
      out.fill(BLUE);
      for (let row = 0; row < 17; row++) {
        const move = (row % 2 ? 1 : -1) * t * 3 + row * 29;
        for (let y = 0; y < 9; y++) {
          for (let x = 0; x < W; x++) {
            const sx = 214 + ((((x + move) % 88) + 88) % 88);
            if (sx < 296 && isLetter(sx, 15 + y)) out[(row * 12 + y) * W + x] = NAVY;
          }
        }
      }
      const hit = t < 5 || t % 8 > 5; // schokken
      const x = 22 + (hit ? between(-8, 8) : 0);
      const y = 50 + (hit ? between(-4, 4) : 0);
      const gap = hit ? between(5, 10) : 3;
      big404(x - gap, y, CYAN);
      big404(x + gap, y + (hit ? 3 : 0), MAGENTA);
      big404(x, y, WHITE);
      for (let l = (t * 2) % 5; l < H; l += 5) {
        for (let q = 0; q < W; q++) if (out[l * W + q] === WHITE) out[l * W + q] = CYAN;
      }
      noise(hit ? 7 : 2, 0, 8);
      tear(hit ? 8 : 2, hit ? 46 : 8, 14, 0);
      return out;
    }
    t -= FOUT;

    // 5. Beeld valt weg en start in blokken weer op
    if (t === 0) order = Array.from({ length: 20 * 13 }, (_, i) => Math.floor(i / 20) / 13 + Math.random() * 0.35);
    const p = ((t - 2) / (REBOOT - 3)) * 1.35;
    for (let b = 0; b < order.length; b++) {
      if (order[b] <= p) continue;
      const near = t > 1 && order[b] < p + 0.09;
      rect((b % 20) * 16, Math.floor(b / 20) * 16, 16, 16, near ? [CYAN, NAVY, WHITE][rnd(3)] : BLACK);
    }
    if (t < 2) rect(between(0, 60), 98, between(120, 260), 2, WHITE); // oude tv die uitgaat
    return out;
  };
}

export default function CrashScreen({ src, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const small = document.createElement("canvas");
    small.width = W;
    small.height = H;
    const smallCtx = small.getContext("2d");
    const frame = smallCtx.createImageData(W, H);
    const pixels = new Uint32Array(frame.data.buffer);
    const palette = COLORS.map(([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r);

    let draw = null;
    let visible = false;
    let raf = 0;
    let last = 0;
    let tick = 0;
    let gone = false;

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / FPS - 4) return;
      last = now;
      const out = draw(tick++);
      for (let i = 0; i < out.length; i++) pixels[i] = palette[out[i]];
      smallCtx.putImageData(frame, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
    };
    const update = () => {
      cancelAnimationFrame(raf);
      if (draw && visible) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    });
    io.observe(canvas);

    // lukt laden niet, dan blijft gewoon het stilstaande plaatje staan
    loadPixels(src)
      .then((base) => {
        if (gone) return;
        draw = createCrash(base);
        update();
      })
      .catch(() => {});

    return () => {
      gone = true;
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [src]);

  return <canvas ref={ref} width={W * SHARP} height={H * SHARP} className={className} aria-hidden="true" />;
}
