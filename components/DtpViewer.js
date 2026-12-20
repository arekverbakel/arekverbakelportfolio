"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import styles from "./DtpViewer.module.css";

/**
 * Knopje met printer-icoon. Klik = drukbestand groot over het hele scherm.
 * Klik of tik op het drukbestand = inzoomen op die plek (en weer terug).
 * Sluiten: kruisje, Escape of naast de afbeelding klikken.
 *
 * Telefoon: de eerste keer staat de tekst erbij. Heb je het drukbestand één keer
 * bekeken, dan blijft alleen het icoon over (onthouden op dat toestel).
 */
const SEEN_KEY = "drukbestand-bekeken";

export default function DtpViewer({ src, alt, label = "Bekijk drukbestand" }) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(null); // null = passend, anders {x, y} (0 t/m 1)
  const [seen, setSeen] = useState(false);
  const stageRef = useRef(null);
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
    setOpen(true);
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
  };

  const close = () => {
    setOpen(false);
    setSeen(true); // pas bij het sluiten, zo zie je de knop kleiner worden
    setZoom(null);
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

  // Na het inzoomen: schuif naar de plek waar je klikte
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !zoom) return;
    stage.scrollLeft = zoom.x * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTop = zoom.y * stage.scrollHeight - stage.clientHeight / 2;
  }, [zoom]);

  const toggleZoom = (e) => {
    e.stopPropagation();
    if (zoom) return setZoom(null);
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    });
  };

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
            <div
              ref={stageRef}
              className={`${styles.stage} ${zoom ? styles.zoomed : ""}`}
              onClick={close}
            >
              <img src={big} alt={alt} className={styles.sheet} onClick={toggleZoom} />
            </div>
            <p className={styles.hint}>
              {zoom ? "Klik om uit te zoomen" : "Klik op het ontwerp om in te zoomen"}
            </p>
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
