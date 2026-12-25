"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { buildSnapshot, tearTransition, slideTransition } from "./pageTransitions";
import { startPageTransition, signalPageReveal } from "@/lib/pageReveal";

// ▼ Kies hier de pagina-overgang:
//   "tear"  = pagina wordt afgescheurd (hoofdkeuze)
//   "slide" = nieuwe pagina schuift van onder naar boven (backup, zoals itsjay.us)
const TRANSITION = "tear";
const SPEED = 1; // hoger = sneller
// Pagina's ZONDER overgang: het beeld klapt er in één keer in, als een echte crash
export const HARD_CUT = ["/binnenkort"];

const twoFrames = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

const TransitionContext = createContext(() => {});
export const usePageTransition = () => useContext(TransitionContext);

export default function PageTransition({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const busy = useRef(false);
  const current = useRef(null); // lopende overgang ({ ready })
  const safety = useRef(null);
  const isFirstRender = useRef(true);

  const markReady = () => {
    clearTimeout(safety.current);
    const wrapper = document.getElementById("smooth-wrapper");
    if (wrapper) wrapper.style.visibility = "";
    const t = current.current;
    current.current = null;
    if (t) t.ready();
    else signalPageReveal();
  };

  const navigate = (href, clickX) => {
    if (busy.current) return; // overgang al bezig

    const url = new URL(href, window.location.href);
    // zelfde pagina (bijv. alleen een #anker): geen overgang
    if (url.pathname === window.location.pathname) {
      const smoother = ScrollSmoother.get();
      // je bent al op deze pagina (bijv. Home in de footer): rustig naar boven
      if (!url.hash && smoother) gsap.to(smoother, { scrollTop: 0, duration: 1.2, ease: "power3.inOut" });
      else router.push(href);
      return;
    }

    if (HARD_CUT.includes(url.pathname)) {
      router.push(href);
      return;
    }

    const snap = buildSnapshot();
    if (!snap) {
      router.push(href);
      return;
    }

    busy.current = true;
    const onDone = () => {
      busy.current = false;
    };

    // Wachten tot de kopie helemaal klaar is, dan in één keer wisselen
    snap.whenReady.then(async () => {
      if (TRANSITION === "slide") {
        current.current = slideTransition(snap, { speed: SPEED, onDone });
      } else {
        const x = typeof clickX === "number" ? clickX : window.innerWidth;
        const side = x >= window.innerWidth / 2 ? 1 : -1;
        current.current = tearTransition(snap, { side, speed: SPEED, onDone });
        // oude pagina onder het blaadje verbergen, zodat je bij het scheuren
        // niet nog een keer de oude pagina ziet
        const wrapper = document.getElementById("smooth-wrapper");
        if (wrapper) wrapper.style.visibility = "hidden";
      }

      startPageTransition(); // animaties op de nieuwe pagina wachten tot het blaadje valt
      // Blaadje eerst laten vertrekken, dan pas de nieuwe pagina opbouwen
      await twoFrames();
      router.push(href);
      // vangnet: als de nieuwe pagina na 4 sec nog niet gemeld is, toch doorgaan
      safety.current = setTimeout(markReady, 4000);
    });
  };

  // Nieuwe pagina staat er (pathname veranderd) → overgang afmaken
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // Even wachten tot de nieuwe pagina echt opgebouwd en getekend is; het
    // blaadje hangt zolang te schommelen
    if (current.current) twoFrames().then(markReady);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
    </TransitionContext.Provider>
  );
}
