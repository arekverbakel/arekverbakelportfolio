"use client";

import { useEffect, useRef } from "react";
import { whenPageVisible } from "@/lib/pageReveal";

/**
 * Video zonder geluid die vanzelf speelt en blijft herhalen, maar alleen als
 * hij in beeld is. Laadt pas als je in de buurt komt.
 *
 * src     1280 × 720, voor de computer
 * small   960 × 540, voor de telefoon
 * still   plaatje voor als de telefoon niet vanzelf wil afspelen (energiebesparing)
 *
 * Nieuwe video? Geef hem een nieuwe bestandsnaam, anders blijft de oude in de cache.
 */
const NEAR = "600px"; // zo ver van tevoren begint hij te laden

export default function LoopVideo({ src, small, still, label, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    video.muted = true; // zonder dit mag hij niet vanzelf spelen
    let visible = false;
    let shown = false; // pas als de pagina zelf te zien is
    const play = () => {
      if (!visible || !shown) return;
      video.play().catch((e) => {
        if (e.name === "NotAllowedError") video.poster = still;
      });
    };
    const load = () => {
      if (video.getAttribute("src")) return;
      video.preload = "auto";
      video.src = window.matchMedia("(max-width: 900px)").matches ? small : src;
    };

    // Op de computer scrollt de pagina in #smooth-wrapper, zonder die root werkt de marge niet
    const root = window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ? document.querySelector("#smooth-wrapper")
      : null;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        load();
        near.disconnect();
      },
      { root, rootMargin: `${NEAR} 0px` }
    );
    const inView = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          load();
          play();
        } else video.pause();
      },
      { threshold: 0.25 }
    );
    near.observe(video);
    inView.observe(video);
    const cancel = whenPageVisible(() => {
      shown = true;
      play();
    });
    // iPhone in energiebesparing: start zodra je het scherm aanraakt
    const onTouch = () => video.paused && play();
    window.addEventListener("touchend", onTouch, { passive: true });
    return () => {
      cancel();
      near.disconnect();
      inView.disconnect();
      window.removeEventListener("touchend", onTouch);
    };
  }, [src, small, still]);

  return (
    <video
      ref={ref}
      className={className}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-label={label}
    />
  );
}
