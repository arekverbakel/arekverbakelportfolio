"use client";

import { useEffect, useRef } from "react";
import styles from "./Marquee.module.css";

/**
 * Doorlopende tekstregel (onderste regel van de projectkaarten).
 * - De tekst wordt op komma's gesplitst in losse termen.
 * - Zijn er te weinig termen om de regel te vullen, dan worden ze herhaald.
 * - Beweegt alleen als hij in beeld is.
 * - Twee identieke helften die samen van rechts naar links schuiven = naadloze loop.
 */
const MIN_CHARS = 90; // minimale lengte van één helft, zodat de kaart altijd vol is
const SECONDS_PER_CHAR = 0.22; // snelheid: hoger = langzamer

export default function Marquee({ text, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const track = ref.current;
    const io = new IntersectionObserver(([e]) => track.classList.toggle(styles.running, e.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(track.parentNode);
    return () => io.disconnect();
  }, []);

  const terms = text
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  // Elke term + scheidingsteken (komma, of extra ruimte na een zin)
  const pieces = terms.map((t) => (t.length > 20 && /[.!?]$/.test(t) ? `${t}   ` : `${t},`));

  // Herhaal tot de helft lang genoeg is
  let half = [];
  let chars = 0;
  while (pieces.length && chars < MIN_CHARS) {
    half = half.concat(pieces);
    chars += pieces.join(" ").length + 1;
  }

  const duration = `${Math.round(chars * SECONDS_PER_CHAR)}s`;
  const group = (hidden) => (
    <span className={styles.group} aria-hidden={hidden || undefined}>
      {half.map((p, i) => (
        <span className={styles.item} key={i}>
          {p}
        </span>
      ))}
    </span>
  );

  return (
    <div className={`${styles.marquee} ${className || ""}`}>
      <span className={styles.srOnly}>{text}</span>
      <div ref={ref} className={styles.track} style={{ animationDuration: duration }} aria-hidden="true">
        {group(true)}
        {group(true)}
      </div>
    </div>
  );
}
