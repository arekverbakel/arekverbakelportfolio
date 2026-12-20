import gsap from "gsap";
import { signalPageReveal } from "@/lib/pageReveal";

/**
 * PAGINA-OVERGANGEN
 *
 * "tear"  = de huidige pagina wordt als een blaadje van een blok afgescheurd
 *           (begint bij de hoek waar je klikt, slingert even aan de andere
 *           hoek en valt dan weg). Hoofdkeuze.
 * "slide" = de nieuwe pagina schuift van onder naar boven over de oude heen,
 *           als een PowerPoint-slide (zoals itsjay.us). Backup.
 *
 * Beide werken met een KOPIE van de huidige pagina die boven alles ligt.
 * De echte nieuwe pagina laadt eronder. Zodra die klaar is (ready), wordt de
 * kopie weggeanimeerd.
 */

export const TEAR_OFFSET = 16; // hoogte van het afgescheurde randje (px)

// Voorbereidingstijd na een klik (ms). De telefoon tekent dan alvast de kopie.
// Op desktop is dit korter, want daar is het nooit een probleem geweest.
const isTouch = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
const PREPARE_MIN_TOUCH = 250;
const PREPARE_MAX_TOUCH = 400;

function el(css) {
  const d = document.createElement("div");
  d.style.cssText = css;
  return d;
}

function stripIds(node) {
  node.removeAttribute?.("id");
  node.querySelectorAll?.("[id]").forEach((n) => n.removeAttribute("id"));
}

/** Maakt een kopie van wat er nu op het scherm staat (pagina + header). */
export function buildSnapshot() {
  const wrapper = document.getElementById("smooth-wrapper");
  if (!wrapper) return null;
  const header = document.querySelector("header");

  const root = el(
    "position:fixed;inset:0;z-index:999;pointer-events:none;overflow:hidden;"
  );
  root.setAttribute("aria-hidden", "true");
  // Nachtversie (Bandit Bars)? Dan blijft het blaadje ook in nachtkleuren.
  if (document.documentElement.classList.contains("nacht")) root.classList.add("nacht");

  // donkere waas op de nieuwe pagina eronder (schaduw van het blaadje)
  const shade = el("position:absolute;inset:0;background:rgba(0,0,0,0.18);opacity:0;");

  const sheet = el(
    "position:absolute;inset:0;background:var(--page-bg);overflow:hidden;will-change:transform;"
  );

  // Waar staat de pagina NU echt op het scherm? Op desktop verschuift
  // ScrollSmoother de inhoud zelf, op de telefoon scrolt de browser gewoon.
  // Door de echte positie te meten klopt de kopie in beide gevallen.
  const realContent = wrapper.firstElementChild;
  const top = realContent ? realContent.getBoundingClientRect().top : 0;

  const pageClone = wrapper.cloneNode(true);
  stripIds(pageClone);

  // LICHTER MAKEN — alles wat nu niet in beeld is, wordt in de kopie
  // verborgen (de ruimte blijft wel bestaan). Dan hoeft de telefoon alleen
  // het stukje te tekenen dat je echt ziet.
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const prune = (real, copy) => {
    const realKids = real.children;
    const copyKids = copy.children;
    for (let i = 0; i < realKids.length; i++) {
      const r = realKids[i];
      const c = copyKids[i];
      if (!c) continue;
      const b = r.getBoundingClientRect();
      const offscreen =
        b.bottom < -40 || b.top > vh + 40 || b.right < -40 || b.left > vw + 40;
      if (offscreen && b.height > 0) {
        c.style.visibility = "hidden";
        if (c.tagName === "IMG") {
          c.style.width = `${b.width}px`;
          c.style.height = `${b.height}px`;
          c.removeAttribute("srcset");
          c.removeAttribute("src");
        }
        c.querySelectorAll("img").forEach((img) => {
          img.removeAttribute("srcset");
          img.removeAttribute("src");
        });
        continue; // niet verder kijken binnen iets dat toch verborgen is
      }
      if (c.tagName === "IMG" && r.currentSrc) {
        // zichtbare foto: precies de versie die al geladen is
        c.removeAttribute("srcset");
        c.src = r.currentSrc;
      }
      prune(r, c);
    }
  };
  prune(wrapper, pageClone);

  // Geen losse "lagen" in de kopie (will-change maakt de telefoon trager)
  pageClone.querySelectorAll('[style*="will-change"]').forEach((n) => {
    n.style.willChange = "auto";
  });

  pageClone.style.cssText = "position:absolute;inset:0;overflow:hidden;";
  const content = pageClone.firstElementChild;
  if (content) {
    // Gewoon neerzetten op de juiste hoogte, zonder transform. Met een
    // transform werd de HELE pagina (van boven tot onder) één grote laag
    // die de telefoon eerst helemaal moest tekenen → witte flits.
    content.style.transform = "none";
    content.style.willChange = "auto";
    content.style.position = "absolute";
    content.style.left = "0px";
    content.style.top = `${top}px`;
    content.style.width = "100%";
  }
  sheet.appendChild(pageClone);

  if (header) {
    const h = header.cloneNode(true);
    stripIds(h);
    h.style.position = "absolute";
    sheet.appendChild(h);
  }

  // zachte "krul"-schaduw over het blaadje
  const curl = el("position:absolute;inset:0;opacity:0;");
  sheet.appendChild(curl);

  root.append(shade, sheet);

  // VOORBEREIDEN — de kopie ligt al bovenop, maar bijna onzichtbaar
  // (opacity 0.01). Zo tekent de telefoon hem alvast, terwijl je nog de echte
  // pagina ziet. Na een korte pauze wordt hij in één keer getoond.
  root.style.opacity = "0.01";
  document.body.appendChild(root);

  const decodes = [...sheet.querySelectorAll("img")]
    .filter((img) => img.getAttribute("src"))
    .map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
  const minWait = new Promise((r) => setTimeout(r, isTouch() ? PREPARE_MIN_TOUCH : 0));
  const maxWait = new Promise((r) => setTimeout(r, isTouch() ? PREPARE_MAX_TOUCH : 150));
  const whenReady = Promise.race([Promise.all([...decodes, minWait]), maxWait])
    .then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    .then(() => {
      root.style.opacity = "";
    });

  return { root, shade, sheet, curl, whenReady };
}

/** Rafelige scheurlijn: lijst met [x in %, y in px]. */
function tearPoints(width, offset) {
  const n = Math.max(24, Math.ceil(width / 12));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const jitter = (Math.random() * 2.6 + 0.8) * (i % 2 ? -1 : 1);
    pts.push([(i / n) * 100, offset + jitter]);
  }
  return pts;
}

/**
 * Afscheur-overgang.
 * side = 1  → klik rechts: rechterhoek scheurt eerst los, blaadje hangt aan linkerhoek
 * side = -1 → klik links:  andersom
 * Geeft { ready() } terug: roep ready() aan zodra de nieuwe pagina staat.
 */
export function tearTransition(snap, { side = 1, speed = 1, onDone } = {}) {
  const { root, shade, sheet, curl } = snap;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const off = TEAR_OFFSET;
  const pts = tearPoints(W, off);

  // blaadje = alles onder de scheurlijn
  sheet.style.clipPath = `polygon(${pts
    .map(([x, y]) => `${x}% ${y}px`)
    .join(", ")}, 100% 100%, 0% 100%)`;
  sheet.style.transformOrigin = side === 1 ? `0px ${off}px` : `${W}px ${off}px`;
  curl.style.background =
    `linear-gradient(to bottom, rgba(0,0,0,0.10), rgba(0,0,0,0) 110px),` +
    `linear-gradient(${side === 1 ? "to left" : "to right"}, rgba(0,0,0,0.08), rgba(0,0,0,0) 35%)`;

  // randje dat even aan het blok blijft hangen (zelfde rafelrand, gespiegeld)
  const stub = el(
    `position:absolute;left:0;top:0;width:100%;height:${off + 6}px;background:var(--page-bg);` +
      `clip-path:polygon(0% 0px, 100% 0px, ${[...pts]
        .reverse()
        .map(([x, y]) => `${x}% ${y}px`)
        .join(", ")});`
  );
  root.appendChild(stub);

  let isReady = false;
  let sway = null;

  const finish = () => {
    root.remove();
    onDone?.();
  };

  const fall = () => {
    sway?.kill();
    signalPageReveal(); // nieuwe pagina komt nu tevoorschijn → animaties mogen starten
    gsap
      .timeline({ onComplete: finish })
      .timeScale(speed)
      .to(sheet, {
        y: H * 1.25,
        x: side * W * 0.08,
        rotation: side * 38,
        duration: 0.6,
        ease: "power2.in",
      })
      .to(shade, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0.1)
      .to(stub, { yPercent: -110, duration: 0.3, ease: "power2.in" }, 0.25);
  };

  const tl = gsap
    .timeline({
      onComplete: () => {
        if (isReady) {
          fall();
        } else {
          // nieuwe pagina nog niet klaar: blaadje schommelt zachtjes aan één hoek
          sway = gsap.to(sheet, {
            rotation: side * 15,
            duration: 0.8,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        }
      },
    })
    .timeScale(speed)
    // 1. scheuren langs de bovenrand
    .to(sheet, { rotation: side * 5, y: 3, duration: 0.25, ease: "power1.in" })
    .to(curl, { opacity: 1, duration: 0.25, ease: "none" }, 0)
    .to(shade, { opacity: 1, duration: 0.5, ease: "none" }, 0)
    // 2. losgescheurde kant zwaait omlaag (slinger)
    .to(sheet, { rotation: side * 20, duration: 0.35, ease: "power2.out" });

  return {
    ready() {
      if (isReady) return;
      isReady = true;
      if (!tl.isActive()) fall(); // anders: fall() start vanzelf na stap 2
    },
  };
}

/**
 * Slide-overgang (backup): nieuwe pagina schuift van onder naar boven over
 * de oude heen, de oude zakt een stukje mee omhoog en wordt donkerder.
 */
export function slideTransition(snap, { speed = 1, onDone } = {}) {
  const { root, shade, sheet } = snap;
  root.appendChild(shade); // waas óver de oude pagina
  shade.style.background = "rgba(0,0,0,0.35)";

  return {
    ready() {
      signalPageReveal();
      const wrapper = document.getElementById("smooth-wrapper");
      const H = window.innerHeight;
      if (!wrapper) {
        root.remove();
        onDone?.();
        return;
      }
      gsap.set(wrapper, {
        zIndex: 1000,
        y: H,
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      });
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(wrapper, {
              clearProps: "zIndex,transform,backgroundColor,borderTopLeftRadius,borderTopRightRadius",
            });
            root.remove();
            onDone?.();
          },
        })
        .timeScale(speed)
        .to(wrapper, { y: 0, duration: 0.9, ease: "power3.inOut" })
        .to(wrapper, { borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: 0.3, ease: "power1.out" }, 0.6)
        .to(sheet, { y: -H * 0.15, duration: 0.9, ease: "power3.inOut" }, 0)
        .to(shade, { opacity: 1, duration: 0.9, ease: "power2.inOut" }, 0);
    },
  };
}
