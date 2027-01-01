"use client";

import { useEffect } from "react";
import gsap from "gsap";
import styles from "./Footer.module.css";

// Hoe ver de naam meeschuift, als deel van de hoogte van de footer (hoger = meer).
const DISTANCE = 0.4;

// ▼ Telefoon (zelfde aanpak als itsjay.us): de naam schuift zachtjes een klein stukje mee.
// distance = hoeveel px in totaal, soft = hoe rustig hij volgt in ms (hoger = trager, zachter)
const PHONE = { distance: 84, soft: 90 };

/**
 * "Arek Verbakel" groot in de footer. Wordt 5x gebruikt:
 * 1x scherp achter de blokken, en 1x wazig (blur) in elk blok. Die wazige
 * versie is één keer getekend en wordt daarna alleen verschoven.
 * Telefoon: daar zie je alleen de scherpe, de blokken zijn echt matglas. De wazige
 * versies zijn daar alleen voor het vallende blaadje (zie .snapshot in Footer.module.css).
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
 * Telefoon: één scherpe naam, met echt matglas in de blokken erboven (Footer.module.css).
 * Omdat het maar om een klein stukje gaat en hij met een zachte vertraging volgt,
 * zie je geen schokjes, ook niet als de telefoon even een beeldje mist.
 */
function followScroll(box, items) {
  // 100vh = scherm zonder adresbalk. window.innerHeight verspringt als die balk in- of uitklapt.
  const ruler = document.createElement("div");
  ruler.style.cssText = "position:fixed;top:0;width:0;height:100vh;visibility:hidden;pointer-events:none";
  document.body.appendChild(ruler);

  let y = null;
  let frame = 0;
  let before = 0;

  const target = () => {
    const r = box.getBoundingClientRect();
    const progress = gsap.utils.clamp(0, 1, (ruler.offsetHeight - r.top) / r.height);
    return (progress - 1) * PHONE.distance;
  };
  const show = (value) => {
    y = value;
    items.forEach((el) => (el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`));
  };
  const tick = (now) => {
    const goal = target();
    const step = 1 - Math.exp(-Math.min(now - before, 50) / PHONE.soft);
    before = now;
    const rest = goal - y;
    if (Math.abs(rest) < 0.05) {
      show(goal);
      frame = 0; // stil: niks meer rekenen tot je weer scrollt
      return;
    }
    show(y + rest * step);
    frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };

  // Alleen als de footer in de buurt is
  const io = new IntersectionObserver(
    ([e]) => {
      window.removeEventListener("scroll", wake);
      if (!e.isIntersecting) return;
      window.addEventListener("scroll", wake, { passive: true });
      wake();
    },
    { rootMargin: "100px 0px" }
  );
  show(target());
  io.observe(box);
  return () => {
    io.disconnect();
    window.removeEventListener("scroll", wake);
    cancelAnimationFrame(frame);
    ruler.remove();
  };
}

/**
 * Laat de naam meeschuiven met het scrollen (parallax).
 * Telefoon: zie followScroll. Computer: hieronder.
 */
export default function FooterMotion() {
  useEffect(() => {
    const items = [...document.querySelectorAll("#smooth-wrapper [data-wordmark]")];
    const box = items[0]?.closest("footer");
    if (!box) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return followScroll(box, items);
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
