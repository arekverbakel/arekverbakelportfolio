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
    // Telefoon: via de grafische chip. Computer: gewoon via GSAP, want daar rekent
    // het soepele scrollen toch al elk beeldje en is GSAP lichter (gemeten).
    const play = () => {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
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
      split.lines.forEach((line, i) => {
        const a = chipAnimate(
          line,
          (p) => ({ opacity: p, transform: `translate3d(0, ${110 * (1 - p)}%, 0)` }),
          { duration: 1.6, ease: "power3.out", delay: 0.15 + i * 0.18 }
        );
        settle(a, line, { opacity: "1", transform: "translate(0%, 0%)" });
        running.push(a);
      });
    };
    const cancel = whenPageVisible(() => {
      trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: play,
      });
    });

    return () => {
      cancel();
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
