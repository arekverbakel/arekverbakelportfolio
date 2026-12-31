"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { startPageTransition, signalPageReveal } from "@/lib/pageReveal";
import { chipAnimate, settle } from "@/lib/chipAnimation";
import Img from "./Img";
import styles from "./DayNight.module.css";

/**
 * Dag/nacht-wissel voor de Bandit Bars-pagina.
 * - <DayNight>        om de hele pagina heen, onthoudt of het dag of nacht is
 * - <DayNightImg>     dagfoto (src) en nachtfoto (nightSrc) op dezelfde plek
 * - <DayNightButton>  het knopje dat alles wisselt
 *
 * Wat je ziet na een klik:
 * 1. alles verdwijnt → alleen de lege achtergrond (wit)
 * 2. de achtergrond verkleurt (wit → lichtgrijs, of andersom)
 * 3. je staat bovenaan en de pagina komt opnieuw binnen, met precies dezelfde
 *    animatie als wanneer je het project voor het eerst opent (ProjectIntro)
 */

// ▼ Instellingen (seconden)
const FADE_OUT = 0.5; // alles verdwijnt
const HOLD = 0.15; // even helemaal leeg
const COLOR = 0.7; // achtergrond verkleurt
const HEADER_IN = 0.8; // header komt terug, samen met de blokken

const EXTRA = 150; // px dat het lege vel op de telefoon buiten het scherm uitsteekt

const Context = createContext(null);
const frames = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));

// Wacht tot foto's echt klaar zijn om te tonen (met een maximum)
const decoded = (imgs, max) =>
  Promise.race([Promise.all(imgs.map((i) => i.decode().catch(() => {}))), sleep(max)]);

export default function DayNight({ children }) {
  const rootRef = useRef(null);
  const busy = useRef(false);
  const cleanup = useRef(null);
  const [night, setNight] = useState(false);
  const [round, setRound] = useState(0); // nieuwe ronde = pagina begint opnieuw
  const [ready, setReady] = useState(false); // nachtfoto's pas laden als het nodig is
  const [waiting, setWaiting] = useState(false);

  const preload = useCallback(() => setReady(true), []);

  // Kleuren van de pagina (achtergrond, blokken): zie .nacht in globals.css.
  // Ga je weg van deze pagina, dan is de rest van de site gewoon weer normaal.
  useEffect(
    () => () => {
      cleanup.current?.();
      document.documentElement.classList.remove("nacht");
    },
    []
  );

  const toggle = async () => {
    if (busy.current) return;
    busy.current = true;
    const next = !night;
    const header = document.querySelector("header");

    // Leeg vel over de hele pagina, in de kleur van de achtergrond.
    // Houdt ook klikken en scrollen tegen zolang de wissel bezig is.
    const sheet = document.createElement("div");
    sheet.className = styles.sheet;
    sheet.style.background = getComputedStyle(document.documentElement).getPropertyValue("--page-bg");
    // tweede laag in de nieuwe kleur, die straks over de eerste heen opkomt
    const tint = document.createElement("div");
    tint.className = styles.tint;
    tint.style.background = next ? "#d9d9d9" : "#ffffff"; // = --page-bg nacht / dag
    sheet.appendChild(tint);
    const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const startY = window.scrollY;
    if (touch) attachToPage(sheet, startY - EXTRA, startY);
    document.body.appendChild(sheet);
    const block = (e) => e.preventDefault();
    const events = ["wheel", "touchmove", "keydown"];
    events.forEach((e) => window.addEventListener(e, block, { passive: false }));

    let gone = false; // pagina ondertussen verlaten?
    const finish = () => {
      events.forEach((e) => window.removeEventListener(e, block));
      sheet.remove();
      busy.current = false;
      cleanup.current = null;
    };
    cleanup.current = () => {
      gone = true;
      finish();
      signalPageReveal();
    };

    setReady(true);
    setWaiting(true);

    // 1. Alles verdwijnt; ondertussen laden de andere foto's (max 4 s)
    //    Via element.animate(): loopt op de grafische chip, dus blijft soepel
    //    terwijl de foto's laden en de pagina opnieuw wordt opgebouwd.
    sheet.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: FADE_OUT * 1000,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
      fill: "both",
    });
    await sleep(0.05);
    // Alleen de bovenste foto hoeft klaar te zijn: daar begin je straks. De rest
    // laadt gewoon door (wachten op alle vijf duurde onnodig lang).
    const first = rootRef.current?.querySelector(next ? "[data-night] img" : "[data-day] img");
    await Promise.all([sleep(FADE_OUT + HOLD), decoded(first ? [first] : [], 4)]);
    if (gone) return;

    // 2. Onder het lege vel: naar boven, en de pagina opnieuw opbouwen.
    //    De animaties wachten tot signalPageReveal().
    const color = tint.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: COLOR * 1000,
      easing: "ease-in-out",
      fill: "both",
    });
    await frames(); // verkleuren loopt al, nu pas het zware werk
    if (gone) return;
    startPageTransition();
    // Vel eerst doortrekken tot bovenaan, zodat je tijdens de sprong niks ziet
    if (touch) attachToPage(sheet, 0, startY);
    toTop();
    flushSync(() => {
      setNight(next);
      setRound((n) => n + 1);
      setWaiting(false);
    });
    document.documentElement.classList.toggle("nacht", next); // onder het vel, zie je niet
    const hero = rootRef.current?.querySelector(next ? "[data-night] img" : "[data-day] img");
    await Promise.all([color.finished.catch(() => {}), decoded(hero ? [hero] : [], 2)]);
    if (gone) return;
    toTop();
    if (touch) attachToPage(sheet, 0, 0); // alleen nog het bovenste stuk
    ScrollTrigger.refresh();

    // 3. Vel weg → blokken, titel en teksten komen binnen zoals de eerste keer
    if (header) {
      const show = chipAnimate(header, (p) => ({ opacity: p }), { duration: HEADER_IN, ease: "power2.out" });
      settle(show, header, { opacity: "" });
    }
    finish();
    signalPageReveal();
  };

  return (
    <Context.Provider value={{ night, used: round > 0, ready, waiting, preload, toggle }}>
      <div key={round} ref={rootRef}>
        {children}
      </div>
    </Context.Provider>
  );
}

// Telefoon: het lege vel hoort bij de PAGINA (absolute) in plaats van vast aan het
// scherm (fixed). Safari op de iPhone tekent een fixed vlak niet achter de
// adresbalk, dan blijft daar een strook van de site zichtbaar (zie ContactMenu.js).
// Loopt van `from` tot voorbij de onderkant van het scherm op scrollplek `y`.
function attachToPage(sheet, from, y) {
  const top = Math.max(0, from);
  const bottom = Math.min(
    document.documentElement.scrollHeight,
    y + Math.max(window.innerHeight, window.screen.height) + EXTRA
  );
  Object.assign(sheet.style, {
    position: "absolute",
    top: `${top}px`,
    bottom: "auto",
    height: `${bottom - top}px`,
  });
}

function toTop() {
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTo(0, false);
  else window.scrollTo(0, 0);
}

export function DayNightImg({ src, nightSrc, alt, nightAlt, sizes, priority }) {
  const { night, ready } = useContext(Context);
  return (
    <div className={styles.stack}>
      <div className={`${styles.layer} ${night ? styles.off : ""}`} aria-hidden={night} data-day>
        <Img src={src} alt={alt} sizes={sizes} priority={priority} />
      </div>
      <div
        className={`${styles.layer} ${night ? "" : styles.off}`}
        aria-hidden={!night}
        data-night
      >
        {ready && <Img src={nightSrc} alt={nightAlt} sizes={sizes} loading="eager" />}
      </div>
    </div>
  );
}

export function DayNightButton({ toNight, toDay }) {
  const { night, used, waiting, preload, toggle } = useContext(Context);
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
        {/* Nog niet gedrukt? Dan springt het maantje om aandacht te trekken */}
        <svg
          viewBox="0 0 24 24"
          className={`${styles.icon} ${used || waiting ? "" : styles.jump}`}
          aria-hidden="true"
        >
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
