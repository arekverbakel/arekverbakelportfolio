import gsap from "gsap";
import { signalPageReveal } from "@/lib/pageReveal";

/**
 * PAGINA-OVERGANGEN
 *
 * "tear"  = de huidige pagina wordt als een blaadje van een blok afgescheurd
 *           (scheurt rechtsboven los, slingert even aan de linkerhoek en
 *           valt dan weg; kant kiezen: SIDE in PageTransition.js). Hoofdkeuze.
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

// Dezelfde bewegingen als GSAP's power1.in, power1.out, power2.in en power2.out
const IN_2 = "cubic-bezier(0.3333, 0, 0.6667, 0.3333)";
const OUT_2 = "cubic-bezier(0.3333, 0.6667, 0.6667, 1)";
const IN_3 = "cubic-bezier(0.3333, 0, 0.6667, 0)";
const OUT_3 = "cubic-bezier(0.3333, 1, 0.6667, 1)";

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

  sheet.className = "snapshot"; // alles in de kopie staat stil (globals.css)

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
  // Wat nu beweegt (lopende tekst op de kaarten, naam in de footer, maantje)
  // zet de kopie stil op precies de plek waar het nu is. Anders moet het
  // vallende blaadje bij elk beeldje opnieuw getekend worden.
  const moving = new Set(
    (document.getAnimations?.() ?? []).map((a) => a.effect?.target).filter(Boolean)
  );
  const visible = []; // [echt, kopie] van losse onderdelen in beeld, om op uit te lijnen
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
      // ook foto's die er wel zijn maar niet te zien (dag/nacht-versie)
      // (data-loop = herhaalde kaarten bij "Andere projecten": die zie je wel)
      const unseen =
        r.getAttribute("aria-hidden") === "true" && !r.hasAttribute("data-loop") && r.querySelector("img") !== null;
      if ((offscreen && b.height > 0) || unseen) {
        c.style.visibility = "hidden";
        if (c.tagName === "IMG") {
          c.style.width = `${b.width}px`;
          c.style.height = `${b.height}px`;
          c.removeAttribute("srcset");
          c.removeAttribute("src");
        }
        const now = getComputedStyle(r);
        if (offscreen && r.offsetHeight && r.tagName !== "SPAN" && /^(block|flex|grid|flow-root)$/.test(now.display)) {
          // Leeg vak van precies dezelfde maat: dan hoeft de browser alles wat
          // erin zit niet nog een keer uit te rekenen
          c.replaceChildren();
          Object.assign(c.style, {
            boxSizing: "border-box",
            width: now.boxSizing === "border-box" ? now.width : `${r.offsetWidth}px`,
            height: now.boxSizing === "border-box" ? now.height : `${r.offsetHeight}px`,
            minHeight: "0",
            maxHeight: "none",
            flex: "none",
            marginTop: now.marginTop,
            marginBottom: now.marginBottom,
          });
          continue;
        }
        c.querySelectorAll("img").forEach((img) => {
          img.removeAttribute("srcset");
          img.removeAttribute("src");
        });
        continue; // niet verder kijken binnen iets dat toch verborgen is
      }
      if (c.tagName === "IMG") c.loading = "eager"; // anders laadt de kopie te laat: leeg vlak
      if (c.tagName === "IMG" && r.currentSrc) {
        // zichtbare foto: precies de versie die al geladen is
        c.removeAttribute("srcset");
        c.src = r.currentSrc;
      }
      if (c.tagName === "VIDEO") {
        // video: een stilstaand beeld van precies dit moment
        const still = document.createElement("canvas");
        still.className = r.className;
        still.width = Math.min(r.videoWidth || 1, Math.round(b.width * 1.5));
        still.height = Math.round((still.width * (r.videoHeight || 9)) / (r.videoWidth || 16));
        if (r.readyState >= 2) {
          still.getContext("2d").drawImage(r, 0, 0, still.width, still.height);
          c.replaceWith(still);
        }
        continue;
      }
      if (moving.has(r)) {
        const now = getComputedStyle(r);
        c.style.transform = now.transform;
        c.style.opacity = now.opacity;
      }
      if (!r.children.length && b.height > 0 && b.width > 0) visible.push([b.top, c]);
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

  // Precies op de echte pagina leggen: door de lege vakken kan de kopie een paar
  // pixels hoger of lager uitkomen. De middelste afwijking telt.
  if (content && visible.length) {
    const step = Math.ceil(visible.length / 25);
    const off = visible
      .filter((_, i) => i % step === 0)
      .map(([y, c]) => y - c.getBoundingClientRect().top)
      .sort((a, b) => a - b);
    const shift = off[Math.floor(off.length / 2)];
    if (Math.abs(shift) > 0.2) content.style.top = `${top + shift}px`;
  }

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
 * side = 1  → rechterhoek scheurt eerst los, blaadje hangt aan linkerhoek
 * side = -1 → andersom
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

  // "Scharnier" om het blaadje heen. Het blaadje zelf scheurt en valt, het
  // scharnier schommelt. Twee losse lagen, want met twee bewegingen op één laag
  // gebruikt de browser de grafische chip niet meer.
  const hinge = el("position:absolute;inset:0;will-change:transform;");
  hinge.style.transformOrigin = sheet.style.transformOrigin;
  root.insertBefore(hinge, sheet);
  hinge.appendChild(sheet);

  let isReady = false;
  let torn = false; // stap 1 + 2 klaar?

  // De bewegingen lopen via element.animate(): die voert de browser uit op de
  // grafische chip. Daardoor blijft het blaadje soepel, ook terwijl de telefoon
  // ondertussen druk is met het opbouwen van de nieuwe pagina.
  // (GSAP moest daarop wachten, dat waren de haperingen.)
  const ms = (s) => (s * 1000) / speed;
  const play = (node, frames, duration, easing, delay = 0) =>
    node.animate(frames, { duration: ms(duration), delay: ms(delay), easing, fill: "both" });
  const pose = (x, y, r) => `translate(${x}px, ${y}px) rotate(${r}deg)`;

  const fall = () => {
    // hoek waar het blaadje nu hangt (gescheurd + stukje schommel)
    const m = new DOMMatrixReadOnly(getComputedStyle(hinge).transform);
    const angle = side * 20 + (Math.atan2(m.b, m.a) * 180) / Math.PI;
    sway.cancel();
    tear.cancel();
    darken.cancel();
    const drop = play(
      sheet,
      [
        { transform: pose(0, 3, angle) },
        { transform: pose(side * W * 0.08, H * 1.25, side * 38) },
      ],
      0.6,
      IN_3
    );
    play(shade, [{ opacity: 1 }, { opacity: 0 }], 0.45, OUT_2, 0.1);
    play(stub, [{ transform: "translateY(0)" }, { transform: "translateY(-110%)" }], 0.3, IN_3, 0.25);
    // nieuwe pagina komt nu tevoorschijn → animaties mogen starten
    signalPageReveal();
    drop.finished
      .catch(() => {})
      .then(() => {
        root.remove();
        onDone?.();
      });
  };

  // 1. scheuren langs de bovenrand  2. losgescheurde kant zwaait omlaag (slinger)
  const tear = sheet.animate(
    [
      { transform: pose(0, 0, 0), easing: IN_2, offset: 0 },
      { transform: pose(0, 3, side * 5), easing: OUT_3, offset: 0.25 / 0.6 },
      { transform: pose(0, 3, side * 20), offset: 1 },
    ],
    { duration: ms(0.6), fill: "both" }
  );
  // Nieuwe pagina nog niet klaar na stap 2? Dan schommelt het blaadje zachtjes aan
  // één hoek. Staat vooraf al klaar, zodat er geen stilstand tussen zit.
  const sway = hinge.animate(
    [{ transform: "rotate(0deg)" }, { transform: `rotate(${side * -5}deg)` }],
    {
      delay: ms(0.6),
      duration: ms(0.8),
      easing: "cubic-bezier(0.37, 0, 0.63, 1)",
      direction: "alternate",
      iterations: Infinity,
    }
  );
  play(curl, [{ opacity: 0 }, { opacity: 1 }], 0.25, "linear");
  const darken = play(shade, [{ opacity: 0 }, { opacity: 1 }], 0.5, "linear");

  tear.finished
    .catch(() => {})
    .then(() => {
      torn = true;
      if (isReady) fall();
    });

  return {
    ready() {
      if (isReady) return;
      isReady = true;
      if (torn) fall(); // anders: fall() start vanzelf na stap 2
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
