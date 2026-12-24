"use client";

import { useEffect, useRef, useState } from "react";
import { whenPageVisible } from "@/lib/pageReveal";
import styles from "./Binnenkort.module.css";

/**
 * 404-video, schermvullend: eerst één keer de intro (AREK → 404), daarna
 * naadloos de loop. Staand scherm = telefoonversie, liggend = computerversie;
 * alleen de versie die past wordt geladen.
 *
 * Nieuwe video? Geef hem een nieuwe bestandsnaam, anders blijft de oude in de cache.
 */
const FILES = {
  computer: {
    intro: "/videos/404-computer-intro-v2.mp4",
    loop: "/videos/404-computer-loop-v2.mp4",
    first: "/images/404-computer-begin-v2.png",
  },
  telefoon: {
    intro: "/videos/404-telefoon-intro.mp4",
    loop: "/videos/404-telefoon-loop.mp4",
    first: "/images/404-telefoon-begin.png",
  },
};
const PORTRAIT = "(orientation: portrait)";

export default function ErrorVideo() {
  const [kind, setKind] = useState(null);

  useEffect(() => {
    const mq = window.matchMedia(PORTRAIT);
    const pick = () => setKind(mq.matches ? "telefoon" : "computer");
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);

  return (
    <section className={styles.screen} data-doodlopend>
      <h1 className="visually-hidden">404 — Oh, dit is niet de bedoeling. Verkeerde pagina, ga terug.</h1>
      {kind && <Player key={kind} kind={kind} />}
    </section>
  );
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
        poster={`/_next/image?url=${encodeURIComponent(FILES[kind].first)}&w=1920&q=80`}
        {...shared}
      />
    </>
  );
}
