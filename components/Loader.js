"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { signalPageReveal } from "@/lib/pageReveal";
import styles from "./Loader.module.css";

/**
 * Pixel-zandlopertje bij het openen van de homepagina. De pagina zelf blijft
 * zolang onzichtbaar (zie "LADEN" in globals.css) en laadt op de achtergrond,
 * zodat je de titel niet meer ziet verspringen.
 * Alleen bij openen/verversen: klik je binnen de site naar home, dan krijg je
 * gewoon het afscheurblaadje.
 */

// ▼ Instellingen (ms)
const MIN = 2400; // zo lang zie je hem minimaal: precies één keer leeglopen + omdraaien (zelfde tijd als in Loader.module.css)
const MAX = 6000; // duurt laden langer, dan toch laten zien
const FADE = 500; // zelfde als in globals.css

/* ---------- De zandloper, getekend in blokjes van 15 bij 15 ---------- */
const SIZE = 15;
const GLASS = [
  "..XXXXXXXXXXX..",
  "...X.......X...",
  "...X.......X...",
  "...X.......X...",
  "...XX.....XX...",
  "....XX...XX....",
  ".....XX.XX.....",
  "......X.X......",
  ".....XX.XX.....",
  "....XX...XX....",
  "...XX.....XX...",
  "...X.......X...",
  "...X.......X...",
  "...X.......X...",
  "..XXXXXXXXXXX..",
];
const row = (y, half) =>
  Array.from({ length: half * 2 + 1 }, (_, i) => [7 - half + i, y]).sort(
    (a, b) => Math.abs(a[0] - 7) - Math.abs(b[0] - 7)
  );
// Zand boven: verdwijnt van boven naar beneden, het midden eerst
const TOP = [...row(2, 3), ...row(3, 3), ...row(4, 2), ...row(5, 1), ...row(6, 0)];
// Zand onder: stapelt op tot een bergje
const BOTTOM = [...row(13, 3), ...row(12, 3), ...row(11, 2), ...row(10, 1), ...row(9, 0)];
const FLOW = 12; // stapjes om leeg te lopen

const glassCells = GLASS.flatMap((line, y) =>
  [...line].flatMap((c, x) => (c === "X" ? [[x, y]] : []))
);
const sand = (step) => {
  const n = Math.round((TOP.length * step) / FLOW);
  const cells = [...glassCells, ...TOP.slice(n), ...BOTTOM.slice(0, n)];
  // het straaltje, om en om zodat het lijkt te vallen
  if (step > 0 && step < FLOW) for (let y = 7; y < 13; y++) if ((y + step) % 2) cells.push([7, y]);
  return cells;
};
const quarter = (cells) => cells.map(([x, y]) => [SIZE - 1 - y, x]); // kwartslag
const full = sand(FLOW);
const FRAMES = [
  ...Array.from({ length: FLOW + 1 }, (_, i) => sand(i)),
  full,
  quarter(full),
  quarter(quarter(full)),
];
// alle beeldjes naast elkaar; de CSS schuift er stap voor stap langs
const PATH = FRAMES.map((cells, f) =>
  [...new Set(cells.map(([x, y]) => `M${x + f * SIZE} ${y}h1v1h-1z`))].join("")
).join("");

export default function Loader() {
  const pathname = usePathname();
  const [state, setState] = useState(pathname === "/" ? "bezig" : "weg");

  useEffect(() => {
    if (state !== "bezig") return;
    let stopped = false;
    let fade;
    const until = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms - performance.now())));
    const loaded = new Promise((r) => {
      if (document.readyState === "complete") r();
      else window.addEventListener("load", r, { once: true });
    });
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    // tel vanaf het moment dat het zandlopertje echt begon te lopen
    const running = document.querySelector("[data-laden] svg")?.getAnimations()[0]?.currentTime ?? 0;
    const ready = Promise.all([loaded, document.fonts?.ready, until(performance.now() + MIN - running)]);
    // MAX is een vangnet, maar altijd minstens 1 seconde na het opstarten van de site
    const limit = until(Math.max(MAX, performance.now() + 1000));
    Promise.race([ready, limit])
      .then(frames) // de titel is nu op maat gezet (HeroTitle.js)
      .then(() => {
        if (stopped) return;
        document.querySelector("[data-laden]")?.setAttribute("data-laden", "klaar");
        signalPageReveal(); // video en teksten mogen nu tevoorschijn komen
        fade = setTimeout(() => setState("weg"), FADE + 100);
      });
    return () => {
      stopped = true;
      clearTimeout(fade);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "weg") return null;
  return (
    <div className={styles.loader} data-laden="bezig" role="status" aria-label="Laden">
      <div className={styles.window}>
        <svg
          className={styles.strip}
          viewBox={`0 0 ${SIZE * FRAMES.length} ${SIZE}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <path d={PATH} fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}
