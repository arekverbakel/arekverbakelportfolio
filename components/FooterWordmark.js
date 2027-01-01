"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { chipAnimate, settle } from "@/lib/chipAnimation";
import styles from "./Footer.module.css";

// Hoe ver de naam meeschuift, als deel van de hoogte van de footer (hoger = meer).
const DISTANCE = 0.4;

// ▼ Telefoon: de naam glijdt één keer op zijn plek zodra de footer in beeld komt.
const PHONE = { visible: 0.25, duration: 1.6, ease: "power3.out" }; // visible = zoveel van de footer zie je dan al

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
 * Telefoon: hier hangt de naam bewust NIET aan het scrollen. Vijf lagen die elk beeldje
 * je vinger moeten volgen lopen op een iPhone uit de pas, en dat zie je als geglitch.
 * Nu krijgen ze samen één beweging mee die vanzelf afloopt, hoe je ook scrollt.
 * Footer helemaal uit beeld = weer klaar voor de volgende keer.
 */
function slideOnce(box, items) {
  let running = [];
  let waiting = false;
  const offset = () => -Math.round(box.offsetHeight * DISTANCE);
  const reset = () => {
    running.forEach((a) => a.cancel());
    running = [];
    const y = offset();
    items.forEach((el) => (el.style.transform = `translate3d(0, ${y}px, 0)`));
    waiting = true;
  };
  const play = () => {
    waiting = false;
    const y = offset();
    running = items.map((el) => {
      const a = chipAnimate(el, (p) => ({ transform: `translate3d(0, ${y * (1 - p)}px, 0)` }), PHONE);
      settle(a, el, { transform: "translate3d(0, 0, 0)" });
      return a;
    });
    // Alle vijf exact tegelijk, anders loopt wazig niet gelijk met scherp
    const now = document.timeline.currentTime;
    running.forEach((a) => (a.startTime = now));
  };
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) reset();
      else if (waiting && e.intersectionRatio >= PHONE.visible) play();
    },
    { threshold: [0, PHONE.visible] }
  );
  reset();
  io.observe(box);
  return () => {
    io.disconnect();
    running.forEach((a) => a.cancel());
  };
}

/**
 * Laat de naam bewegen. Computer: schuift mee met het scrollen (parallax).
 * Telefoon: glijdt op zijn plek als de footer in beeld komt (slideOnce).
 */
export default function FooterMotion() {
  useEffect(() => {
    const items = [...document.querySelectorAll("#smooth-wrapper [data-wordmark]")];
    const box = items[0]?.closest("footer");
    if (!box) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return slideOnce(box, items);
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
