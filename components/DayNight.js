"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import Img from "./Img";
import styles from "./DayNight.module.css";

/**
 * Dag/nacht-wissel voor de Bandit Bars-pagina.
 * - <DayNight>        om de hele pagina heen, onthoudt of het dag of nacht is
 * - <DayNightImg>     twee foto's op elkaar: dag (src) en nacht (nightSrc)
 * - <DayNightButton>  het knopje dat alle foto's tegelijk wisselt
 */
const WIPE = 1.3; // seconden: hoe lang de foto's erover doen (ook in de CSS)
const SCROLL = 2.4; // seconden: daarna terug naar het begin van de pagina

const Context = createContext(null);

export default function DayNight({ children }) {
  const rootRef = useRef(null);
  const [night, setNight] = useState(false);
  const [ready, setReady] = useState(false); // nachtfoto's pas laden als het nodig is
  const [waiting, setWaiting] = useState(false);
  const stopRef = useRef(null);

  const preload = useCallback(() => setReady(true), []);

  useEffect(() => () => stopRef.current?.(), []);

  // Kleuren van de pagina (achtergrond, blokken): zie .nacht in globals.css.
  // Ga je weg van deze pagina, dan is de rest van de site gewoon weer normaal.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("dagnacht");
    return () => html.classList.remove("dagnacht", "nacht");
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("nacht", night);
  }, [night]);

  const toggle = async () => {
    if (waiting) return;
    stopRef.current?.();
    setReady(true);
    setWaiting(true);

    // Wacht tot de nachtfoto's echt klaar zijn (max 4 s), anders zie je gaten
    await new Promise((r) => setTimeout(r, 50));
    const imgs = [...(rootRef.current?.querySelectorAll("[data-night] img") ?? [])];
    await Promise.race([
      Promise.all(imgs.map((i) => i.decode().catch(() => {}))),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
    if (!rootRef.current) return; // pagina ondertussen verlaten

    setNight((n) => !n);
    setWaiting(false);
    stopRef.current = scrollToTop();
  };

  return (
    <Context.Provider value={{ night, ready, waiting, preload, toggle }}>
      <div ref={rootRef}>{children}</div>
    </Context.Provider>
  );
}

// Eerst de wissel laten zien, dan rustig omhoog langs alle foto's.
// Scrollt of tikt de bezoeker zelf, dan stopt het meteen.
function scrollToTop() {
  const smoother = ScrollSmoother.get();
  if (!smoother) return null;

  const pos = { y: 0 };
  let tween;
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  const stop = () => {
    wait.kill();
    tween?.kill();
    events.forEach((e) => window.removeEventListener(e, stop));
  };
  const wait = gsap.delayedCall(WIPE + 0.2, () => {
    pos.y = smoother.scrollTop();
    tween = gsap.to(pos, {
      y: 0,
      duration: SCROLL,
      ease: "power2.inOut",
      onUpdate: () => smoother.scrollTop(pos.y),
      onComplete: stop,
    });
  });
  events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  return stop;
}

export function DayNightImg({ src, nightSrc, alt, nightAlt, sizes }) {
  const { night, ready } = useContext(Context);
  return (
    <div className={styles.stack}>
      <div className={styles.layer} aria-hidden={night}>
        <Img src={src} alt={alt} sizes={sizes} />
      </div>
      <div
        className={`${styles.layer} ${styles.night} ${night ? styles.on : ""}`}
        aria-hidden={!night}
        data-night
      >
        {ready && <Img src={nightSrc} alt={nightAlt} sizes={sizes} />}
      </div>
    </div>
  );
}

export function DayNightButton({ toNight, toDay }) {
  const { night, waiting, preload, toggle } = useContext(Context);
  const ref = useRef(null);

  // Nachtfoto's alvast laden als je in de buurt van het knopje komt
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          preload();
          io.disconnect();
        }
      },
      { rootMargin: "1500px 0px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [preload]);

  return (
    <div ref={ref} className={styles.buttonRow}>
      <button
        type="button"
        className={`${styles.button} ${night ? styles.toDay : ""}`}
        onClick={toggle}
        aria-busy={waiting}
      >
        <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
          {night ? (
            <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <circle cx="12" cy="12" r="4.6" fill="currentColor" stroke="none" />
              <path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7" />
            </g>
          ) : (
            <path d="M20.6 14.6A9 9 0 0 1 9.4 3.4a9 9 0 1 0 11.2 11.2z" fill="currentColor" />
          )}
        </svg>
        <span>{night ? toDay : toNight}</span>
      </button>
    </div>
  );
}
