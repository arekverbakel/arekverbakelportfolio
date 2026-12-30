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
const MIN = 3300; // zo lang zie je hem minimaal: precies één keer leeglopen + omdraaien (zelfde tijd als in Loader.module.css)
const MAX = 7000; // duurt laden langer, dan toch laten zien
const FADE = 500; // zelfde als in globals.css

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
    // de showreel heeft zijn eerste beeld klaarstaan (Showreel.js)
    const showreel = new Promise((r) => {
      if (document.querySelector("[data-eerste-beeld]")) r();
      else window.addEventListener("showreel:klaar", r, { once: true });
    });
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    // tel vanaf het moment dat het zandlopertje echt begon te lopen
    const running = document.querySelector("[data-zandloper]")?.getAnimations()[0]?.currentTime ?? 0;
    const ready = Promise.all([loaded, showreel, document.fonts?.ready, until(performance.now() + MIN - running)]);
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
        <div className={styles.rows} data-zandloper>
          <div className={styles.sheet} />
        </div>
      </div>
    </div>
  );
}
