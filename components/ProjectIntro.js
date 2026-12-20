"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { whenPageVisible } from "@/lib/pageReveal";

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

    let tl;
    const cancel = whenPageVisible(() => {
      tl = gsap.timeline({ delay: START, defaults: { duration: DURATION, ease: EASE } });
      tl.to(block, { y: 0, opacity: 1, scale: 1 }, STEP.block)
        .to(panel, { y: 0, opacity: 1, scale: 1 }, STEP.panel)
        .to(q("title"), { yPercent: 0 }, STEP.title)
        .to(q("label"), { yPercent: 0 }, STEP.label)
        .to(q("value"), { yPercent: 0 }, STEP.value)
        .add(() => gsap.set([...block, ...panel], { clearProps: "transform" }));
    });

    return () => {
      cancel();
      tl?.kill();
      masks.forEach((m) => {
        const t = m.firstChild;
        if (t) m.parentNode?.insertBefore(t, m);
        m.remove();
      });
    };
  }, []);

  return null;
}
