"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whenPageVisible } from "@/lib/pageReveal";
import { chipAnimate, settle } from "@/lib/chipAnimation";
import styles from "./Showreel.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Showreel op home, beweegt precies zoals de video op itsjay.us:
 * - computer: komt binnen zoals de blokken op de projectpagina's (ProjectIntro.js), begint klein (40%) net op de bovenrand van de titel, volgt de muis naar links en
 *   rechts, en groeit bij het scrollen tot de breedte van het dienstenblok
 * - telefoon: geen animatie, staat vast tussen "EEN HELE GOEDE" en de titel
 *
 * <ShowreelSpot>   de lege plek boven de titel op de computer
 * <ShowreelPhone>  de video op de telefoon
 * <ShowreelGrow>   de groeiende video van de computer, direct onder de hero
 *
 * Nieuwe video? Geef hem een nieuwe bestandsnaam, anders blijft de oude in de cache.
 */

// ▼ Instellingen (gelijk aan itsjay.us, behalve de eerste twee)
const START_SIZE = 0.4; // breedte bovenaan de pagina, als deel van het scherm
const ON_TITLE = 0.16; // onderkant video, gemeten vanaf de bovenkant van de titel (deel van de lettergrootte)
const EDGE = 32; // px ruimte tot de rand van het scherm als hij de muis volgt
const FOLLOW = 0.15; // hoe snel hij de muis volgt (1 = meteen)
// Binnenkomst, gelijk aan de blokken in ProjectIntro.js (tijden in seconden)
const REVEAL = { rise: 24, scale: 0.95, duration: 1, ease: "expo.out", delay: 0.15, afterLoader: 0.45 };
const PLAY_DELAY = 500; // ms wachten met afspelen zodra hij in beeld is
// Pas afspelen als hij helemaal binnen is. De video springt na 0,4 s van zwart naar
// lichtgrijs: gebeurt dat tijdens het binnenkomen, dan lijkt het een flits.
const AFTER_REVEAL = 150; // computer: ms na het binnenkomen
const PHONE_WAIT = 700; // telefoon: ms nadat de pagina te zien is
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
      // De video staat verkleind op de pagina: reken de 24px om, zodat je er ook echt 24 ziet
      const rise = (REVEAL.rise * mask.offsetWidth) / (mask.getBoundingClientRect().width || 1); // || 1: op de telefoon is hij verborgen
      // Na het zandlopertje komt de pagina eerst zelf op, anders mis je de beweging
      const delay = document.querySelector("[data-laden]") ? REVEAL.afterLoader : REVEAL.delay;
      reveal = chipAnimate(
        mask,
        (p) => ({
          opacity: p,
          transform: `translate3d(0, ${rise * (1 - p)}px, 0) scale(${REVEAL.scale + (1 - REVEAL.scale) * p})`,
        }),
        { duration: REVEAL.duration, ease: REVEAL.ease, delay }
      );
      // eindstand, zodat de video ook op het afscheurblaadje staat (pageTransitions.js)
      mask.style.opacity = "1";
      settle(reveal, mask, { opacity: "1", transform: "" });
    });
    return () => {
      cancel();
      reveal?.cancel();
      mask.style.opacity = "";
    };
  }, [still]);

  // Speelt alleen als hij in beeld is. De versie die op dit scherm verborgen is
  // komt nooit in beeld en wordt dus ook niet gedownload.
  useEffect(() => {
    const video = videoRef.current;
    video.muted = true; // React zet dit niet altijd in de pagina, en zonder dit mag het niet vanzelf
    let timer;
    let visible = false;
    let shown = false; // pas afspelen als de pagina echt te zien is
    let notBefore = 0; // eerder mag hij niet beginnen
    let started = false;
    let primed = false;
    const play = () => {
      if (!visible || !shown || performance.now() < notBefore - 5) return;
      started = true;
      video.play().catch(() => {});
    };
    const playSoon = () => {
      clearTimeout(timer);
      timer = setTimeout(play, Math.max(PLAY_DELAY, notBefore - performance.now()));
    };
    // Eerste beeld van de video alvast klaarzetten terwijl hij nog onzichtbaar is, zodat
    // je de wissel van plaatje naar video nooit ziet. Het zandlopertje wacht hierop.
    const ready = () => {
      video.dataset.eersteBeeld = "";
      window.dispatchEvent(new Event("showreel:klaar"));
    };
    const prime = () => {
      if (primed) return;
      primed = true;
      const hold = () => {
        if (!started) video.pause();
        ready();
      };
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(hold);
      else video.addEventListener("playing", hold, { once: true });
      video.play().catch(ready); // mag niet vanzelf (energiebesparing): dan blijft het plaatje staan
    };
    const cancel = whenPageVisible(() => {
      const delay = document.querySelector("[data-laden]") ? REVEAL.afterLoader : REVEAL.delay;
      const wait = still ? PHONE_WAIT : (delay + REVEAL.duration) * 1000 + AFTER_REVEAL;
      notBefore = performance.now() + wait;
      shown = true;
      playSoon();
    });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      clearTimeout(timer);
      if (visible) {
        video.preload = "auto"; // alvast laden achter het zandlopertje
        prime();
        playSoon();
      } else video.pause();
    });
    io.observe(video);
    // iPhone in energiebesparing weigert automatisch afspelen: dan start hij
    // zodra je het scherm aanraakt
    const onTouch = () => video.paused && play();
    window.addEventListener("touchend", onTouch, { passive: true });
    return () => {
      cancel();
      io.disconnect();
      clearTimeout(timer);
      window.removeEventListener("touchend", onTouch);
    };
  }, [still]);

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
  return <div className={styles.spot} />;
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
    const title = document.querySelector("h1");
    const mm = gsap.matchMedia();

    mm.add(DESKTOP, () => {
      let startY = 0; // van zijn eindplek naar zijn plek op de titel
      let startScale = 1;
      let room = 0; // hoeveel hij opzij kan als hij klein is
      let mouse = 0; // -1 (links) t/m 1 (rechts)
      let x = 0;
      let last = "";

      const measure = () => {
        const t = title.getBoundingClientRect();
        const line = t.top + parseFloat(getComputedStyle(title).fontSize) * ON_TITLE;
        const b = section.getBoundingClientRect();
        const free = b.width - 2 * EDGE;
        startScale = (free * START_SIZE) / box.offsetWidth;
        room = (free * (1 - START_SIZE)) / 2;
        const half = (box.offsetHeight * startScale) / 2;
        startY = line - half - (b.top + box.offsetTop + box.offsetHeight / 2);
      };

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "top 110px", // net onder de vaste header
        onRefresh: measure,
      });

      const END = "translate3d(0.00px, 0.00px, 0) scale(1.0000)";
      const draw = () => {
        const p = trigger.progress;
        if (p === 1 && x === 0 && last === END) return; // voorbij gescrold: niks te doen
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
      // de titel krijgt pas na het laden zijn echte grootte (HeroTitle.js)
      const ro = new ResizeObserver(measure);
      ro.observe(title);
      window.addEventListener("pointermove", onMove, { passive: true });
      gsap.ticker.add(draw);
      return () => {
        gsap.ticker.remove(draw);
        ro.disconnect();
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
