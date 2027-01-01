"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { whenPageVisible } from "@/lib/pageReveal";
import { chipAnimate, settle } from "@/lib/chipAnimation";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

// ▼ Instellingen telefoon. Teksten zijn daar veel meer regels lang, dus de wachttijd
// tussen de regels samen is nooit langer dan STAGGER_TOTAL (anders komt de laatste
// regel pas na seconden). "early" = zo ver onder het scherm begint hij al. De computer blijft op 1,6 s / 0,18 s / top 85%.
const PHONE = { early: "5%", duration: 1.2, stagger: 0.12, STAGGER_TOTAL: 0.6 };

// ▼ Telefoon, teksten op de projectpagina's en in elk blok met data-rustig (Wie is die
// mediavormgever, Diensten, Ervaringen). Elke regel begint pas als je hem echt ziet
// ("inside" = zo ver binnen het scherm), zodat je de hele beweging meekrijgt.
// "maxWait" = langer hoeft een regel nooit op de vorige te wachten, ook niet bij snel scrollen.
const CALM = { inside: "-5%", duration: 1.5, stagger: 0.13, maxWait: 0.5 };

/**
 * Splitst de tekst in regels en laat elke regel omhoog "in beeld schuiven"
 * zodra hij in het scherm scrolt — zelfde principe als de GSAP
 * "responsive line splits on scroll" demo (SplitText + gemaskeerde regels).
 */
export default function SplitReveal({ as: Tag = "div", className, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const split = new SplitText(el, {
      type: "lines",
      linesClass: "split-line",
    });

    // Elke regel krijgt een overflow:hidden wrapper, zodat de regel er
    // van onderaf "in schuift" i.p.v. gewoon zichtbaar te worden.
    const wrappers = split.lines.map((line) => {
      const wrapper = document.createElement("div");
      wrapper.style.overflow = "hidden";
      // Iets extra ruimte rechts: door de krappe letter-spacing (-5%) steekt de
      // laatste letter uit en werd daar een randje van afgesneden.
      wrapper.style.paddingRight = "0.1em";
      wrapper.style.marginRight = "-0.1em";
      // En onderaan, anders worden de staartjes van g, j, p en y afgeknipt.
      // Alleen bij regels met zulke letters: bij HOOFDLETTERS schoof de titel
      // anders over het vak eronder heen (PORTFOLIO).
      if (/[gjpqyç,;()[\]{}|@]/.test(line.innerText)) {
        wrapper.style.paddingBottom = "0.15em";
        wrapper.style.marginBottom = "-0.15em";
      }
      line.parentNode.insertBefore(wrapper, line);
      wrapper.appendChild(line);
      return wrapper;
    });

    // Beginstand meteen (verstopt), maar pas animeren als de pagina echt
    // zichtbaar is (na de afscheur-overgang).
    gsap.set(split.lines, { yPercent: 110, opacity: 0 });
    let trigger;
    let tween;
    const running = [];
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    // Telefoon: via de grafische chip. Computer: gewoon via GSAP, want daar rekent
    // het soepele scrollen toch al elk beeldje en is GSAP lichter (gemeten).
    const rise = (line, duration, delay) => {
      const a = chipAnimate(
        line,
        (p) => ({ opacity: p, transform: `translate3d(0, ${110 * (1 - p)}%, 0)` }),
        { duration, ease: "power3.out", delay }
      );
      settle(a, line, { opacity: "1", transform: "translate(0%, 0%)" });
      running.push(a);
    };
    const play = () => {
      if (desktop) {
        tween = gsap.to(split.lines, {
          yPercent: 0,
          opacity: 1,
          duration: 1.6,
          ease: "power3.out",
          stagger: 0.18,
          delay: 0.15,
        });
        return;
      }
      const step = Math.min(PHONE.stagger, PHONE.STAGGER_TOTAL / split.lines.length);
      split.lines.forEach((line, i) => rise(line, PHONE.duration, i * step));
    };
    let io;
    const cancel = whenPageVisible(() => {
      if (!desktop && el.closest("article, [data-rustig]")) {
        // Rustig op de telefoon: regel voor regel, op het moment dat je hem ziet
        let next = 0; // wanneer de volgende regel mag beginnen (ms)
        io = new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (!e.isIntersecting) return;
              io.unobserve(e.target);
              const now = performance.now();
              const start = Math.min(Math.max(now, next), now + CALM.maxWait * 1000);
              next = start + CALM.stagger * 1000;
              rise(split.lines[wrappers.indexOf(e.target)], CALM.duration, (start - now) / 1000);
            }),
          { rootMargin: `0px 0px ${CALM.inside} 0px` }
        );
        wrappers.forEach((w) => io.observe(w));
        return;
      }
      if (!desktop) {
        // Telefoon: de browser meldt zelf wanneer de tekst in beeld komt. ScrollTrigger
        // onthoudt posities van voor het laden en was op projectpagina's ~100px te laat.
        io = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            io.disconnect();
            play();
          },
          { rootMargin: `0px 0px ${PHONE.early} 0px` }
        );
        io.observe(el);
        return;
      }
      trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: play,
      });
    });

    return () => {
      cancel();
      io?.disconnect();
      trigger?.kill();
      tween?.kill();
      running.forEach((a) => a.cancel());
      split.revert();
      wrappers.forEach((w) => w.remove());
    };
  }, []);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
