"use client";

import { useEffect, useRef } from "react";

/**
 * MEDIAVORMGEVER op de homepage, precies uitgelijnd:
 * - Desktop: de M begint exact bij "EEN", de R eindigt exact bij "GOEDE".
 * - Telefoon (≤640px): "MEDIA" in het midden, "VORMGEVER" van "EEN" tot "GOEDE".
 *
 * De lettergrootte wordt uitgerekend op basis van de echte breedte van de
 * letters (zonder de witruimte die in het lettertype naast de M en R zit),
 * dus het klopt op elke schermbreedte.
 */
export default function HeroTitle({ className, mediaClassName }) {
  const titleRef = useRef(null);
  const mediaRef = useRef(null);
  const vormRef = useRef(null);

  useEffect(() => {
    const h1 = titleRef.current;
    const media = mediaRef.current;
    const vorm = vormRef.current;
    if (!h1 || !media || !vorm) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const REF = 100; // meetgrootte in px

    const fit = () => {
      const isMobile = window.matchMedia("(max-width: 640px)").matches;
      const style = getComputedStyle(h1);
      const targetWidth = h1.clientWidth;
      if (!targetWidth) return;

      // 1. Meet op referentiegrootte
      h1.style.fontSize = `${REF}px`;
      media.style.marginLeft = "0px";
      vorm.style.marginLeft = "0px";

      const range = document.createRange();
      if (isMobile) {
        range.selectNodeContents(vorm);
      } else {
        range.setStartBefore(media);
        range.setEndAfter(vorm);
      }
      const advanceWidth = range.getBoundingClientRect().width;

      // 2. Witruimte links van de eerste letter en rechts van de laatste
      const firstChar = isMobile ? "V" : "M";
      ctx.font = `${style.fontWeight} ${REF}px ${style.fontFamily}`;
      const first = ctx.measureText(firstChar);
      const last = ctx.measureText("R");
      const leftGap = -first.actualBoundingBoxLeft;
      const rightGap = last.width - last.actualBoundingBoxRight;
      const letterSpacing = parseFloat(style.letterSpacing) || 0; // laatste letter heeft nog spatiëring erachter

      const inkWidth = advanceWidth - letterSpacing - leftGap - rightGap;
      if (inkWidth <= 0) return;

      // 3. Schaal zodat de letters precies de breedte vullen
      const scale = targetWidth / inkWidth;
      h1.style.fontSize = `${REF * scale}px`;
      const shift = `${-leftGap * scale}px`;
      if (isMobile) vorm.style.marginLeft = shift;
      else media.style.marginLeft = shift;
    };

    let frame;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    schedule();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }
    // Op de telefoon klapt de adresbalk in/uit tijdens het scrollen. Dat telt ook
    // als "resize", maar de breedte blijft gelijk: dan niet opnieuw meten.
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      schedule();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <h1 ref={titleRef} className={className}>
      <span ref={mediaRef} className={mediaClassName}>
        MEDIA
      </span>
      <span ref={vormRef}>VORMGEVER</span>
    </h1>
  );
}
