"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { whenPageVisible } from "@/lib/pageReveal";
import { chipAnimate, settle } from "@/lib/chipAnimation";

/**
 * Binnenkomst van een projectpagina (zoals itsjay.us/work/...):
 * 1. zwart vak komt binnen (iets lager, iets kleiner, doorzichtig → op z'n plek)
 * 2. grijs vak volgt
 * 3. titel glijdt omhoog uit een "gleuf" (masker)
 * 4. kopjes (Jaar, Diensten, Samenvatting)
 * 5. waarden + samenvatting
 *
 * Werkt met data-intro="block | panel | title | label | value" in de pagina.
 */

// ▼ Instellingen
const START = 0.15; // pauze (sec) nadat het afgescheurde blaadje begint te vallen
const EASE = "expo.out"; // = cubic-bezier(.16,1,.3,1), dezelfde als itsjay.us
const DURATION = 1;
// Telefoon: teksten rustiger laten opkomen (de blokken blijven gelijk)
const PHONE_TEXT = { ease: "power3.out", duration: 1.4 };
const STEP = {
  block: 0, // zwart vak
  panel: 0.1, // grijs vak
  title: 0.2,
  label: 0.4,
  value: 0.5,
};

export default function ProjectIntro() {
  useEffect(() => {
    const q = (s) => [...document.querySelectorAll(`[data-intro="${s}"]`)];
    const block = q("block");
    const panel = q("panel");
    const texts = [...q("title"), ...q("label"), ...q("value")];

    // Elke tekst krijgt een masker (overflow hidden), zodat hij er van onderaf
    // "in schuift" in plaats van gewoon zichtbaar te worden.
    const masks = texts.map((t) => {
      const m = document.createElement("div");
      m.style.overflow = "hidden";
      // Iets extra ruimte rechts: door de krappe letter-spacing (-5%) steekt de
      // laatste letter uit en werd daar een randje van afgesneden.
      m.style.paddingRight = "0.1em";
      m.style.marginRight = "-0.1em";
      t.parentNode.insertBefore(m, t);
      m.appendChild(t);
      return m;
    });

    gsap.set([...block, ...panel], { y: 24, opacity: 0, scale: 0.95 });
    gsap.set(texts, { y: 0, yPercent: 105 });

    // Loopt op de grafische chip (chipAnimation.js), dus blijft soepel terwijl de
    // telefoon nog bezig is met de foto's en de rest van de pagina.
    const running = [];
    const phone = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const play = (els, step, pose, end) =>
      els.forEach((el) => {
        const speed = phone && pose === text ? PHONE_TEXT : { ease: EASE, duration: DURATION };
        const a = chipAnimate(el, pose, { ...speed, delay: START + step });
        settle(a, el, end);
        running.push(a);
      });
    const box = (p) => ({
      opacity: p,
      transform: `translate3d(0, ${24 * (1 - p)}px, 0) scale(${0.95 + 0.05 * p})`,
    });
    const text = (p) => ({ transform: `translate3d(0, ${105 * (1 - p)}%, 0)` });
    const boxEnd = { opacity: "1", transform: "" };
    const textEnd = { transform: "translate(0%, 0%)" };

    const cancel = whenPageVisible(() => {
      play(block, STEP.block, box, boxEnd);
      play(panel, STEP.panel, box, boxEnd);
      play(q("title"), STEP.title, text, textEnd);
      play(q("label"), STEP.label, text, textEnd);
      play(q("value"), STEP.value, text, textEnd);
    });

    return () => {
      cancel();
      running.forEach((a) => a.cancel());
      masks.forEach((m) => {
        const t = m.firstChild;
        if (t) m.parentNode?.insertBefore(t, m);
        m.remove();
      });
    };
  }, []);

  return null;
}
