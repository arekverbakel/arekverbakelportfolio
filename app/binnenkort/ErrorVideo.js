"use client";

import { useEffect, useRef, useState } from "react";
import { whenPageVisible } from "@/lib/pageReveal";
import { FILES, PORTRAIT, currentKind, posterUrl } from "@/lib/crashVideo";
import styles from "./Binnenkort.module.css";

/**
 * 404-video, schermvullend: eerst één keer de intro (AREK → 404), daarna
 * naadloos de loop. Staand scherm = telefoonversie, liggend = computerversie;
 * alleen de versie die past wordt geladen.
 * Bestanden: lib/crashVideo.js.
 */

export default function ErrorVideo() {
  const [kind, setKind] = useState(null);

  useEffect(() => {
    const mq = window.matchMedia(PORTRAIT);
    const pick = () => setKind(currentKind());
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);

  useEffect(lockPage, []);

  return (
    <section className={styles.screen} data-doodlopend>
      <h1 className="visually-hidden">404 — Oh, dit is niet de bedoeling. Verkeerde pagina, ga terug.</h1>
      {kind && <Player key={kind} kind={kind} />}
    </section>
  );
}

/**
 * De pagina staat muurvast. Hij is op de telefoon bewust iets hoger dan het
 * scherm (zwart tot achter de adresbalk), daardoor kon je hem verschuiven.
 * Vegen, scrollen, knijpen en de pijltjestoetsen doen hier dus niks.
 * Geen `overflow: hidden`: Safari tekent dan niet meer achter de adresbalk.
 */
const SCROLL_KEYS = [" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];
function lockPage() {
  const stop = (e) => {
    if (e.cancelable) e.preventDefault();
  };
  const keys = (e) => {
    // alt/ctrl/cmd + toets laten werken (bijv. terug in de browser)
    if (SCROLL_KEYS.includes(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) e.preventDefault();
  };
  // toch verschoven (bijv. na verversen)? Meteen terug naar boven
  const back = () => {
    if (window.scrollY > 0) window.scrollTo(0, 0);
  };
  const hard = { passive: false };
  window.addEventListener("touchmove", stop, hard);
  window.addEventListener("wheel", stop, hard);
  window.addEventListener("gesturestart", stop, hard); // knijpen op de iPhone
  window.addEventListener("keydown", keys);
  window.addEventListener("scroll", back);
  back();
  return () => {
    window.removeEventListener("touchmove", stop, hard);
    window.removeEventListener("wheel", stop, hard);
    window.removeEventListener("gesturestart", stop, hard);
    window.removeEventListener("keydown", keys);
    window.removeEventListener("scroll", back);
  };
}

function Player({ kind }) {
  const introRef = useRef(null);
  const loopRef = useRef(null);
  const [looping, setLooping] = useState(false);

  useEffect(() => {
    const intro = introRef.current;
    const loop = loopRef.current;
    intro.muted = loop.muted = true; // anders mag hij niet vanzelf starten
    let ready = false; // afscheurblaadje weg?
    let visible = false;
    let introDone = false;

    const play = () => {
      if (ready && visible) (introDone ? loop : intro).play().catch(() => {});
    };
    const toLoop = () => {
      introDone = true;
      play();
    };
    // intro pas weghalen als de loop echt loopt, dan zie je geen zwart beeldje
    const swap = () => setLooping(true);
    intro.addEventListener("ended", toLoop);
    intro.addEventListener("error", toLoop);
    loop.addEventListener("playing", swap);

    const cancel = whenPageVisible(() => {
      ready = true;
      play();
    });

    // staat stil buiten beeld
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) play();
      else {
        intro.pause();
        loop.pause();
      }
    });
    io.observe(intro);

    // iPhone in energiebesparing start pas na een aanraking
    window.addEventListener("touchend", play, { passive: true });

    return () => {
      cancel();
      io.disconnect();
      window.removeEventListener("touchend", play);
      intro.removeEventListener("ended", toLoop);
      intro.removeEventListener("error", toLoop);
      loop.removeEventListener("playing", swap);
    };
  }, []);

  const shared = { muted: true, playsInline: true, preload: "auto", disablePictureInPicture: true, "aria-hidden": true };
  return (
    <>
      <video ref={loopRef} className={styles.video} src={FILES[kind].loop} loop {...shared} />
      <video
        ref={introRef}
        className={`${styles.video} ${looping ? styles.done : ""}`}
        src={FILES[kind].intro}
        poster={posterUrl(kind)}
        {...shared}
      />
    </>
  );
}
