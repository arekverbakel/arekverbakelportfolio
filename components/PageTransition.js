"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { buildSnapshot, tearTransition, slideTransition } from "./pageTransitions";
import { startPageTransition, signalPageReveal } from "@/lib/pageReveal";
import { PROJECTS } from "@/lib/projects";
import { warmPage, visibleImagesReady } from "@/lib/pageHeroes";

// ▼ Kies hier de pagina-overgang:
//   "tear"  = pagina wordt afgescheurd (hoofdkeuze)
//   "slide" = nieuwe pagina schuift van onder naar boven (backup, zoals itsjay.us)
const TRANSITION = "tear";
const SPEED = 1; // hoger = sneller
// Overal dezelfde kant:  1 = scheurt rechtsboven los en valt links weg
//                       -1 = andersom
const SIDE = 1;
const PHOTO_WAIT = 700; // ms: zo lang mag het blaadje blijven hangen tot de bovenste foto klaar is
const TOO_LONG = 5000; // ms: nieuwe pagina dan nog niet binnen? Dan gewoon rechtstreeks openen
// Pagina's ZONDER overgang: het beeld klapt er in één keer in, als een echte crash
export const HARD_CUT = ["/FOUT_404"];

// Deze pagina's worden na het openen van de site rustig één voor één klaargezet,
// zodat er na een klik niks meer opgehaald hoeft te worden. Nieuwe projecten in
// lib/projects.js komen er vanzelf bij.
const PAGES = ["/portfolio", "/over-mij", "/", ...PROJECTS.map((p) => p.slug)].filter(
  (p) => !HARD_CUT.includes(p)
);
const whenIdle = (cb) =>
  window.requestIdleCallback ? window.requestIdleCallback(cb, { timeout: 1000 }) : setTimeout(cb, 100);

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
  const target = useRef(null); // pagina waar we nu naartoe gaan
  const queued = useRef(null); // klik tijdens een lopende overgang: daarna meteen doen

  // Alle pagina's klaarzetten, met steeds een pauze ertussen (alles tegelijk hapert).
  // Daarna ook hun bovenste foto, één voor één (niet bij databesparing).
  useEffect(() => {
    let stopped = false;
    let timer;
    const next = (i) => {
      if (stopped) return;
      if (i >= PAGES.length) {
        const net = navigator.connection;
        if (!net?.saveData && !/2g/.test(net?.effectiveType ?? "")) photos(0);
        return;
      }
      try {
        router.prefetch(PAGES[i]);
      } catch {}
      timer = setTimeout(() => whenIdle(() => next(i + 1)), 150);
    };
    const photos = (i) => {
      if (stopped || i >= PAGES.length) return;
      warmPage(PAGES[i]).then(() => {
        timer = setTimeout(() => whenIdle(() => photos(i + 1)), 100);
      });
    };
    timer = setTimeout(() => whenIdle(() => next(0)), 1000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Terugknop naar een pagina die de browser bewaard had, terwijl het blaadje er
  // nog hing (zie TOO_LONG): schoon beginnen
  useEffect(() => {
    const onShow = (e) => {
      if (e.persisted && busy.current) window.location.reload();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const markReady = () => {
    clearTimeout(safety.current);
    const wrapper = document.getElementById("smooth-wrapper");
    if (wrapper) wrapper.style.visibility = "";
    const t = current.current;
    current.current = null;
    if (t) t.ready();
    else signalPageReveal();
  };

  const navigate = (href) => {
    const url = new URL(href, window.location.href);
    if (busy.current) {
      // overgang al bezig: onthouden, tenzij het dezelfde pagina is (dubbelklik)
      if (url.pathname !== target.current) queued.current = href;
      return;
    }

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

    let snap = null;
    try {
      snap = buildSnapshot();
    } catch {} // kopie mislukt: dan zonder blaadje, maar je komt er wel
    if (!snap) {
      router.push(href);
      return;
    }

    busy.current = true;
    target.current = url.pathname;
    const onDone = () => {
      busy.current = false;
      const next = queued.current;
      queued.current = null;
      if (next) navigate(next);
    };

    // Wachten tot de kopie helemaal klaar is, dan in één keer wisselen
    snap.whenReady.then(async () => {
      if (TRANSITION === "slide") {
        current.current = slideTransition(snap, { speed: SPEED, onDone });
      } else {
        current.current = tearTransition(snap, { side: SIDE, speed: SPEED, onDone });
        // oude pagina onder het blaadje verbergen, zodat je bij het scheuren
        // niet nog een keer de oude pagina ziet
        const wrapper = document.getElementById("smooth-wrapper");
        if (wrapper) wrapper.style.visibility = "hidden";
      }

      startPageTransition(); // animaties op de nieuwe pagina wachten tot het blaadje valt
      // Blaadje eerst laten vertrekken, dan pas de nieuwe pagina opbouwen
      await twoFrames();
      router.push(href);
      // Vangnet: duurt het te lang, dan opent de browser de pagina rechtstreeks. Het
      // blaadje blijft zolang hangen. (Eerst viel het hier toch, en dan zag je de
      // OUDE pagina weer.) Alleen zonder internet ga je terug naar waar je was.
      safety.current = setTimeout(() => {
        if (navigator.onLine === false) markReady();
        else window.location.assign(href);
      }, TOO_LONG);
    });
  };

  // Nieuwe pagina staat er (pathname veranderd) → overgang afmaken
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    clearTimeout(safety.current);
    // Even wachten tot de nieuwe pagina echt opgebouwd en getekend is; het
    // blaadje hangt zolang te schommelen
    if (current.current) twoFrames().then(() => visibleImagesReady(PHOTO_WAIT)).then(markReady);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
    </TransitionContext.Provider>
  );
}
