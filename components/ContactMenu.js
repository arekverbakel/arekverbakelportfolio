"use client";

import { useEffect, useRef } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import styles from "./ContactMenu.module.css";

const EMAIL = "arekverbakelbusiness@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/arek-verbakel-91885128a/";
const OPEN_EVENT = "open-contact";

// ▼ Instellingen (milliseconden). Volgorde: wit → blokken → tekst, logo's en kruisje.
// Blokken bewegen als de blokken op de projectpagina's (ProjectIntro), teksten
// glijden omhoog uit een "gleuf" zoals op home (SplitReveal).
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)"; // expo.out
const EASE_IN = "cubic-bezier(0.5, 0, 0.75, 0)"; // zelfde idee, andersom
const EASE_WHITE = "cubic-bezier(0.45, 0, 0.55, 1)";
const OPEN = {
  white: { delay: 0, duration: 450, easing: EASE_WHITE },
  block: { delay: 350, step: 90, duration: 1000, easing: EASE_OUT },
  text: { delay: 800, step: 60, duration: 1000, easing: EASE_OUT },
};
// Sluiten = alles andersom, en vlotter zodat je niet hoeft te wachten
const CLOSE = {
  text: { delay: 0, step: 25, duration: 300, easing: EASE_IN },
  block: { delay: 240, step: 60, duration: 320, easing: EASE_IN },
  white: { delay: 600, duration: 400, easing: EASE_WHITE },
};

const EXTRA = 150; // px dat het wit op de telefoon boven en onder het scherm uitsteekt

const SHOWN = { opacity: "1", transform: "none" };
const HIDDEN = {
  white: { opacity: "0", transform: "none" },
  block: { opacity: "0", transform: "translate3d(0, 24px, 0) scale(0.95)" },
  text: { opacity: "1", transform: "translate3d(0, 105%, 0)" },
};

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
 * Staat één keer in app/layout.js en is altijd al opgebouwd (maar onzichtbaar),
 * zodat er bij een klik alleen nog iets hoeft te bewegen.
 */
export default function ContactMenu() {
  const rootRef = useRef(null);
  const whiteRef = useRef(null);
  const closeRef = useRef(null);
  const requestClose = useRef(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const white = whiteRef.current;
    const blocks = [...root.querySelectorAll("[data-block]")];
    const texts = [...root.querySelectorAll("[data-text]")];
    let isOpen = false;
    let opener = null;
    let running = [];
    let timers = [];

    // Loopt via de grafische chip (element.animate). Vertrekt altijd vanaf hoe
    // het er NU uitziet, dus halverwege sluiten of openen springt niet.
    const play = (open) => {
      const t = open ? OPEN : CLOSE;
      const jobs = [];
      const add = (els, kind) =>
        els.forEach((el, i) => {
          const now = getComputedStyle(el);
          jobs.push({
            el,
            from: { opacity: now.opacity, transform: now.transform },
            to: open ? SHOWN : HIDDEN[kind],
            duration: t[kind].duration,
            easing: t[kind].easing,
            delay: t[kind].delay + (open ? i : els.length - 1 - i) * (t[kind].step || 0),
          });
        });
      add([white], "white");
      add(blocks, "block");
      add(texts, "text");

      running.forEach((a) => a.cancel());
      running = jobs.map(({ el, from, to, ...timing }) => {
        Object.assign(el.style, to); // eindstand; de animatie ligt er zolang overheen
        return el.animate([from, to], { ...timing, fill: "backwards" });
      });
    };

    const onKey = (e) => {
      if (e.key === "Escape") requestClose.current();
      if (e.key !== "Tab") return;
      // Tab blijft binnen dit scherm
      const items = [...root.querySelectorAll("a, button")];
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    };

    // Telefoon: het scherm hoort tijdelijk bij de PAGINA (absolute) in plaats van
    // vast aan het scherm (fixed). Safari op de iPhone laat de pagina doorlopen
    // achter de adresbalk, maar tekent een fixed vlak daar niet: dan bleef er
    // onderin een strook van de site zichtbaar tot het wit helemaal dekkend was.
    const isTouch = () => !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const attachToPage = () => {
      const y = window.scrollY;
      const pageHeight = document.documentElement.scrollHeight;
      const top = Math.max(0, y - EXTRA);
      const bottom = Math.min(pageHeight, y + Math.max(window.innerHeight, window.screen.height) + EXTRA);
      Object.assign(white.style, { position: "absolute", top: `${top}px`, height: `${bottom - top}px` });
      Object.assign(root.style, {
        position: "absolute",
        top: `${y}px`,
        bottom: "auto",
        height: `${window.innerHeight}px`,
      });
    };
    const detachFromPage = () =>
      [white, root].forEach((el) =>
        Object.assign(el.style, { position: "", top: "", bottom: "", height: "" })
      );

    const show = () => {
      if (isOpen) return;
      isOpen = true;
      timers.forEach(clearTimeout);
      opener = document.activeElement;
      // Pagina erachter staat stil. NIET body overflow hidden gebruiken: dan
      // verdwijnt de scrollbalk en verspringt de hele site.
      ScrollSmoother.get()?.paused(true);
      detachFromPage();
      if (isTouch()) attachToPage();
      white.style.visibility = root.style.visibility = "visible";
      root.style.pointerEvents = "auto";
      root.scrollTop = 0;
      play(true);
      closeRef.current.focus({ preventScroll: true });
      window.addEventListener("keydown", onKey);
    };

    const hide = () => {
      if (!isOpen) return;
      isOpen = false;
      window.removeEventListener("keydown", onKey);
      root.style.pointerEvents = "none";
      play(false);
      timers = [
        // Telefoon: pas scrollen als het wit weg is, want dat zit aan de pagina vast
        setTimeout(
          () => ScrollSmoother.get()?.paused(false),
          CLOSE.white.delay + (isTouch() ? CLOSE.white.duration : 0)
        ),
        setTimeout(() => {
          white.style.visibility = root.style.visibility = "hidden";
          detachFromPage();
          opener?.focus?.({ preventScroll: true });
        }, CLOSE.white.delay + CLOSE.white.duration),
      ];
    };

    // Openen zet een stap in de geschiedenis, zodat "terug" het scherm sluit
    // in plaats van dat je de site verlaat.
    const onOpen = () => {
      show();
      if (!window.history.state?.contact) {
        window.history.pushState({ ...window.history.state, contact: true }, "");
      }
    };
    const onPop = (e) => (e.state?.contact ? show() : hide());
    requestClose.current = () => {
      if (window.history.state?.contact) window.history.back(); // → onPop → hide
      else hide();
    };

    // Telefoon gedraaid of adresbalk in/uit terwijl het scherm open is
    const onResize = () => {
      if (!isOpen || !isTouch()) return;
      detachFromPage();
      attachToPage();
    };

    window.addEventListener("resize", onResize);
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
      timers.forEach(clearTimeout);
      running.forEach((a) => a.cancel());
      if (isOpen) ScrollSmoother.get()?.paused(false);
    };
  }, []);

  return (
    <>
      {/* Los wit vlak, op de telefoon groter dan het scherm (zie attachToPage) */}
      <div ref={whiteRef} className={styles.white} aria-hidden="true" />
      <div ref={rootRef} className={styles.overlay} role="dialog" aria-modal="true" aria-label="Contact">
      <div className={styles.closeWrap} data-block>
        <button
          ref={closeRef}
          type="button"
          className={styles.close}
          onClick={() => requestClose.current()}
          aria-label="Sluiten"
        >
          <span className={styles.mask}>
            <svg data-text viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
        </button>
      </div>

      <div className={styles.blocks}>
        <div data-block>
          <a href={`mailto:${EMAIL}`} className={`${styles.block} ${styles.mail}`}>
            <span className={styles.mask}>
              {/* Dichte witte envelop, de vouwlijn heeft de kleur van het blok */}
              <svg data-text className={styles.mailLogo} viewBox="0 0 24 17" aria-hidden="true">
                <rect width="24" height="17" rx="1" fill="currentColor" />
                <path d="M-1 1.1L12 11.4L25 1.1" fill="none" stroke="var(--mario)" strokeWidth="1.3" strokeLinejoin="round" />
              </svg>
            </span>
            <span>
              <span className={styles.mask}>
                <span data-text className={styles.title}>Mail sturen</span>
              </span>
              <span className={styles.mask}>
                <span data-text className={styles.sub}>{EMAIL}</span>
              </span>
            </span>
          </a>
        </div>
        <div data-block>
          <a
            href={LINKEDIN}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.block} ${styles.linkedin}`}
          >
            <span className={styles.mask}>
              <svg data-text className={styles.linkedinLogo} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </span>
            <span>
              <span className={styles.mask}>
                <span data-text className={styles.title}>LinkedIn</span>
              </span>
              <span className={styles.mask}>
                <span data-text className={styles.sub}>Arek Verbakel</span>
              </span>
            </span>
          </a>
        </div>
      </div>
      </div>
    </>
  );
}
