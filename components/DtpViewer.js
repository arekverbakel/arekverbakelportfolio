"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { createPanZoom } from "@/lib/panZoom";
import styles from "./DtpViewer.module.css";

/**
 * Knopje met printer-icoon. Klik = drukbestand groot over het hele scherm.
 * Zoomen, knijpen, slepen en draaien zit in lib/panZoom.js.
 * Sluiten: kruisje, Escape of naast de afbeelding klikken.
 *
 * Telefoon: de eerste keer staat de tekst erbij. Heb je het drukbestand één keer
 * bekeken, dan blijft alleen het icoon over (onthouden op dat toestel).
 */
const SEEN_KEY = "drukbestand-bekeken";

export default function DtpViewer({ src, alt, label = "Bekijk drukbestand" }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [touch, setTouch] = useState(false);
  const [seen, setSeen] = useState(false);
  const [turns, setTurns] = useState(0); // halve slagen, voor het icoon
  const [found, setFound] = useState(false); // al eens gedraaid? dan geen seintje meer
  const panZoomRef = useRef(null);
  const rotateRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const closeRef = useRef(null);
  const buttonRef = useRef(null);

  // next/image-adres: de grote versie (3840px) zodat de kleine letters leesbaar zijn
  const big = `/_next/image?url=${encodeURIComponent(src)}&w=3840&q=80`;

  useEffect(() => {
    try {
      if (localStorage.getItem(SEEN_KEY)) setSeen(true);
    } catch {}
  }, []);

  const show = () => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    setOpen(true);
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
  };

  const close = () => {
    setOpen(false);
    setSeen(true); // pas bij het sluiten, zo zie je de knop kleiner worden
    setZoomed(false);
    setLoaded(false);
    setTurns(0);
  };

  const rotate = () => {
    if (!panZoomRef.current) return;
    panZoomRef.current.rotate();
    setTurns((n) => n + 1);
    setFound(true);
  };

  useEffect(() => {
    if (!open) return;
    const opener = buttonRef.current;
    const smoother = ScrollSmoother.get();
    // Pagina erachter staat stil. NIET body overflow hidden gebruiken: dan
    // verdwijnt de scrollbalk en verspringt de hele site.
    smoother?.paused(true);
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        e.preventDefault(); // Tab wisselt tussen de twee knoppen hier
        const onClose = document.activeElement === closeRef.current;
        (onClose ? rotateRef : closeRef).current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      smoother?.paused(false);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  // Zodra het bestand geladen is: zoomen en slepen aanzetten
  useEffect(() => {
    if (!open || !loaded) return;
    const panZoom = createPanZoom(stageRef.current, imgRef.current, {
      onZoomChange: setZoomed,
      onTapOutside: close,
    });
    panZoomRef.current = panZoom;
    return () => {
      panZoomRef.current = null;
      panZoom.destroy();
    };
  }, [open, loaded]);

  // Stond het bestand al in de cache, dan komt er geen onLoad meer
  useEffect(() => {
    if (open && imgRef.current?.complete && imgRef.current.naturalWidth) setLoaded(true);
  }, [open]);

  let hint = "Even laden…";
  if (loaded && touch) hint = zoomed ? "Dubbeltik om uit te zoomen" : "Tik of knijp om in te zoomen";
  else if (loaded) hint = zoomed ? "Sleep om te bewegen, klik om uit te zoomen" : "Klik op het ontwerp om in te zoomen";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.button} ${seen ? styles.seen : ""}`}
        onClick={show}
        aria-label={label}
        aria-haspopup="dialog"
      >
        <img src="/images/icoon-printer.png" alt="" className={styles.icon} />
        <span>{label}</span>
      </button>

      {open &&
        createPortal(
          <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={alt}>
            <div ref={stageRef} className={`${styles.stage} ${zoomed ? styles.zoomed : ""}`}>
              <img
                ref={imgRef}
                src={big}
                alt={alt}
                className={`${styles.sheet} ${loaded ? styles.loaded : ""}`}
                draggable="false"
                onLoad={() => setLoaded(true)}
              />
            </div>
            <p className={styles.hint}>{hint}</p>
            <button
              ref={rotateRef}
              type="button"
              className={`${styles.close} ${styles.rotate}`}
              onClick={rotate}
              aria-label="Ontwerp omdraaien"
              title="Omdraaien"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                aria-hidden="true"
                style={{ transform: `rotate(${turns * 180}deg)` }}
              >
                {/* twee pijlen; een halve slag gedraaid ziet hij er precies hetzelfde uit */}
                <g
                  className={found ? undefined : styles.nudge}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />
                </g>
              </svg>
            </button>
            <button
              ref={closeRef}
              type="button"
              className={styles.close}
              onClick={close}
              aria-label="Sluiten"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
