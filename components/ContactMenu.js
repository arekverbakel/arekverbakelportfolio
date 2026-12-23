"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import styles from "./ContactMenu.module.css";

const EMAIL = "arekverbakelbusiness@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/arek-verbakel-91885128a/";
const OPEN_EVENT = "open-contact";
const CLOSE_MS = 250; // zelfde tijd als .closing in ContactMenu.module.css

/** Knop die het contactscherm opent (header + footer). */
export function ContactButton({ className, children }) {
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      {children}
    </button>
  );
}

/**
 * Wit scherm over de hele site met twee blokken: mail en LinkedIn.
 * Sluiten: kruisje, Escape of de terugknop van de browser/telefoon.
 * Staat één keer in app/layout.js.
 */
export default function ContactMenu() {
  const [state, setState] = useState("closed"); // closed | open | closing
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  // Openen zet een stap in de geschiedenis, zodat "terug" het scherm sluit
  // in plaats van dat je de site verlaat.
  useEffect(() => {
    const open = () => {
      if (!window.history.state?.contact) {
        window.history.pushState({ ...window.history.state, contact: true }, "");
      }
      setState("open");
    };
    const onPop = (e) =>
      setState((s) => (e.state?.contact ? "open" : s === "open" ? "closing" : s));
    window.addEventListener(OPEN_EVENT, open);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener(OPEN_EVENT, open);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  const close = () => {
    if (window.history.state?.contact) window.history.back();
    else setState("closing");
  };

  useEffect(() => {
    if (state !== "closing") return;
    const id = setTimeout(() => setState("closed"), CLOSE_MS);
    return () => clearTimeout(id);
  }, [state]);

  useEffect(() => {
    if (state !== "open") return;
    const opener = document.activeElement;
    const smoother = ScrollSmoother.get();
    const oldOverflow = document.body.style.overflow;
    smoother?.paused(true); // pagina erachter staat stil
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      // Tab blijft binnen dit scherm
      const items = [...dialogRef.current.querySelectorAll("a, button")];
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = oldOverflow;
      smoother?.paused(false);
      opener?.focus?.({ preventScroll: true });
    };
  }, [state]);

  if (state === "closed") return null;

  return (
    <div
      ref={dialogRef}
      className={`${styles.overlay} ${state === "closing" ? styles.closing : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Contact"
    >
      <button ref={closeRef} type="button" className={styles.close} onClick={close} aria-label="Sluiten">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </button>

      <div className={styles.blocks}>
        <a href={`mailto:${EMAIL}`} className={`${styles.block} ${styles.mail}`}>
          <svg className={styles.logo} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="1.5" y="4" width="21" height="16" rx="2.5" />
            <path d="M2.5 6l9.5 7.5L21.5 6" />
          </svg>
          <span>
            <span className={styles.title}>Mail sturen</span>
            <span className={styles.sub}>{EMAIL}</span>
          </span>
        </a>
        <a
          href={LINKEDIN}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.block} ${styles.linkedin}`}
        >
          <svg className={styles.logo} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
          <span>
            <span className={styles.title}>LinkedIn</span>
            <span className={styles.sub}>Arek Verbakel</span>
          </span>
        </a>
      </div>
    </div>
  );
}
