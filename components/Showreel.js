"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whenPageVisible } from "@/lib/pageReveal";
import styles from "./Showreel.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Showreel op home, beweegt precies zoals de video op itsjay.us:
 * - computer: komt van boven naar beneden tevoorschijn, begint klein (35%) boven de titel, volgt de muis naar links en
 *   rechts, en groeit bij het scrollen tot de breedte van het dienstenblok
 * - telefoon: geen animatie, staat vast tussen "EEN HELE GOEDE" en de titel
 *
 * <ShowreelSpot>   de lege plek boven de titel op de computer
 * <ShowreelPhone>  de video op de telefoon
 * <ShowreelGrow>   de groeiende video van de computer, direct onder de hero
 *
 * Nieuwe video? Geef hem een nieuwe bestandsnaam, anders blijft de oude in de cache.
 */

// ▼ Instellingen (gelijk aan itsjay.us)
const START_SIZE = 0.35; // breedte bovenaan de pagina, als deel van het scherm
const EDGE = 32; // px ruimte tot de rand van het scherm als hij de muis volgt
const FOLLOW = 0.15; // hoe snel hij de muis volgt (1 = meteen)
const REVEAL = { duration: 1200, delay: 600, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
const PLAY_DELAY = 500; // ms wachten met afspelen zodra hij in beeld is
const DESKTOP = "(min-width: 768px)"; // zelfde grens als in Showreel.module.css

const BIG = "/videos/showreel.mp4"; // 1920 × 1080
const SMALL = "/videos/showreel-mobiel.mp4"; // 1280 × 720, voor de telefoon
const POSTER = `/_next/image?url=${encodeURIComponent("/images/showreel-begin.png")}&w=1200&q=80`;

// still = meteen zichtbaar, zonder animatie (telefoon)
function Player({ src, still = false }) {
  const maskRef = useRef(null);
  const videoRef = useRef(null);

  // Tevoorschijn komen, zodra de pagina echt te zien is
  useEffect(() => {
    if (still) return;
    const mask = maskRef.current;
    let reveal;
    const cancel = whenPageVisible(() => {
      reveal = mask.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], {
        ...REVEAL,
        fill: "backwards",
      });
      // eindstand, zodat de video ook op het afscheurblaadje staat (pageTransitions.js)
      mask.style.clipPath = "none";
    });
    return () => {
      cancel();
      reveal?.cancel();
      mask.style.clipPath = "";
    };
  }, [still]);

  // Speelt alleen als hij in beeld is. De versie die op dit scherm verborgen is
  // komt nooit in beeld en wordt dus ook niet gedownload.
  useEffect(() => {
    const video = videoRef.current;
    video.muted = true; // React zet dit niet altijd in de pagina, en zonder dit mag het niet vanzelf
    let timer;
    let visible = false;
    const play = () => visible && video.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      clearTimeout(timer);
      if (visible) timer = setTimeout(play, PLAY_DELAY);
      else video.pause();
    });
    io.observe(video);
    // iPhone in energiebesparing weigert automatisch afspelen: dan start hij
    // zodra je het scherm aanraakt
    const onTouch = () => video.paused && play();
    window.addEventListener("touchend", onTouch, { passive: true });
    return () => {
      io.disconnect();
      clearTimeout(timer);
      window.removeEventListener("touchend", onTouch);
    };
  }, []);

  return (
    <div ref={maskRef} className={styles.mask}>
      <video
        ref={videoRef}
        className={styles.video}
        src={src}
        poster={POSTER}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-label="Showreel van Arek Verbakel"
      />
    </div>
  );
}

export function ShowreelSpot() {
  return <div className={styles.spot} data-showreel-spot />;
}

export function ShowreelPhone() {
  return (
    <div className={styles.phone}>
      <Player src={SMALL} still />
    </div>
  );
}

export function ShowreelGrow() {
  const sectionRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const box = boxRef.current;
    const spot = document.querySelector("[data-showreel-spot]");
    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      let startY = 0; // van zijn eindplek naar het midden van de lege plek
      let startScale = 1;
      let room = 0; // hoeveel hij opzij kan als hij klein is
      let mouse = 0; // -1 (links) t/m 1 (rechts)
      let x = 0;
      let last = "";

      const measure = () => {
        const s = spot.getBoundingClientRect();
        const b = section.getBoundingClientRect();
        const free = b.width - 2 * EDGE;
        startScale = (free * START_SIZE) / box.offsetWidth;
        room = (free * (1 - START_SIZE)) / 2;
        startY = s.top + s.height / 2 - (b.top + box.offsetTop + box.offsetHeight / 2);
      };

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "top 10%",
        onRefresh: measure,
      });

      const draw = () => {
        const p = trigger.progress;
        const scale = startScale + (1 - startScale) * p;
        const max = room * (1 - p);
        x += (gsap.utils.clamp(-max, max, mouse * max) - x) * FOLLOW;
        if (Math.abs(x) < 0.05) x = 0;
        const next = `translate3d(${x.toFixed(2)}px, ${(startY * (1 - p)).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        if (next !== last) box.style.transform = last = next;
      };

      const onMove = (e) => {
        if (e.pointerType === "mouse") mouse = (e.clientX / window.innerWidth - 0.5) * 2;
      };

      measure();
      draw();
      window.addEventListener("pointermove", onMove, { passive: true });
      gsap.ticker.add(draw);
      return () => {
        gsap.ticker.remove(draw);
        window.removeEventListener("pointermove", onMove);
        trigger.kill();
        box.style.transform = "";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} className={styles.grow}>
      <div ref={boxRef} className={styles.box}>
        <Player src={BIG} />
      </div>
    </section>
  );
}
