"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { createPanZoom } from "@/lib/panZoom";
import styles from "./DtpViewer.module.css";

/**
 * Knopje met printer-icoon. Klik = drukbestand groot over het hele scherm.
 * Zoomen, knijpen en slepen zit in lib/panZoom.js.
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
  };

  useEffect(() => {
    if (!open) return;
    const opener = buttonRef.current;
    const smoother = ScrollSmoother.get();
    const oldOverflow = document.body.style.overflow;
    smoother?.paused(true); // pagina erachter staat stil
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        e.preventDefault(); // het kruisje is de enige knop hier
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = oldOverflow;
      smoother?.paused(false);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  // Zodra het bestand geladen is: zoomen en slepen aanzetten
  useEffect(() => {
    if (!open || !loaded) return;
    return createPanZoom(stageRef.current, imgRef.current, {
      onZoomChange: setZoomed,
      onTapOutside: close,
    });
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
