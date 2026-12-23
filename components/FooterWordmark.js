"use client";

import { useEffect } from "react";
import gsap from "gsap";
import styles from "./Footer.module.css";

// Hoe ver de naam meeschuift, als deel van de hoogte van de footer (hoger = meer).
// Zelfde getal staat als --distance in Footer.module.css (telefoon).
const DISTANCE = 0.4;

/**
 * "Arek Verbakel" groot in de footer. Wordt 5x gebruikt:
 * 1x scherp achter de blokken, en 1x wazig (blur) in elk blok. Die wazige
 * versie is één keer getekend en wordt daarna alleen verschoven. Dat ziet
 * eruit als matglas, maar kost de telefoon bijna niks.
 */
export function Wordmark({ blur = false }) {
  return (
    <span className={`${styles.wordmark} ${blur ? styles.blur : ""}`} aria-hidden="true">
      <span className={styles.wordmarkInner} data-wordmark>
        <span className={styles.wordmarkLine}>Arek</span><span className={styles.wordmarkLine}>Verbakel</span>
      </span>
    </span>
  );
}

/**
 * Laat de naam meeschuiven bij het scrollen (parallax) op de COMPUTER.
 * Op de telefoon doet de browser dit zelf, met CSS (zie Footer.module.css):
 * dan loopt het precies gelijk met je vinger.
 */
export default function FooterMotion() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const items = [...document.querySelectorAll("#smooth-wrapper [data-wordmark]")];
    const box = items[0]?.closest("footer");
    if (!box) return;
    let last = null;

    const update = () => {
      const r = box.getBoundingClientRect();
      const progress = gsap.utils.clamp(0, 1, (window.innerHeight - r.top) / r.height);
      const y = Math.round((progress - 1) * r.height * DISTANCE * 100) / 100;
      if (y === last) return; // niks veranderd = niks doen
      last = y;
      items.forEach((el) => (el.style.transform = `translate3d(0, ${y}px, 0)`));
    };

    // Alleen rekenen als de footer in beeld is
    const io = new IntersectionObserver(
      ([e]) => {
        gsap.ticker.remove(update);
        if (e.isIntersecting) gsap.ticker.add(update);
      },
      { rootMargin: "100px 0px" }
    );
    // De footer (vijf losse namen, vier uitgeknipte blokken) telt bij elk beeldje
    // mee in het rekenwerk, ook als hij ver buiten beeld is. Daarom staat hij uit
    // tot je op 800px afstand bent: dan is hij klaar voordat je hem ziet.
    const near = new IntersectionObserver(
      ([e]) => box.classList.toggle(styles.far, !e.isIntersecting),
      // root = het scrollvak zelf, anders telt de marge van 800px niet mee
      { root: document.getElementById("smooth-wrapper"), rootMargin: "800px 0px" }
    );
    update();
    io.observe(box);
    near.observe(box);
    return () => {
      near.disconnect();
      box.classList.remove(styles.far);
      io.disconnect();
      gsap.ticker.remove(update);
    };
  }, []);

  return null;
}
