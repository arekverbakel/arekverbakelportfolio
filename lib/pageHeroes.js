import { CARD_SIZES, DEFAULT_SIZES, imageUrls } from "./imageUrl";
import { PROJECTS } from "./projects";

/**
 * De foto's die je als eerste ziet op elke pagina, [foto, sizes]. Ze worden alvast
 * klaargezet, zodat ze er meteen staan als het blaadje valt.
 * Andere bovenste foto op een pagina? Pas hem hier ook aan (vergeten = alleen iets later).
 */
const DOEK = "(max-width: 640px) 60vw, (min-width: 1280px) 700px, 60vw";
const HEROES = {
  "/portfolio": PROJECTS.slice(0, 2).map((p) => [p.image, CARD_SIZES]),
  "/over-mij": [["/images/profile.png"]],
  "/smart": [["/images/smart-poster.png"]],
  "/studio-giftig": [["/images/herman-voorbeeld-studio.png"]],
  "/200-euro": [["/images/project-200.png"]],
  "/bandit-bars": [["/images/bandit-bars-reep-voorkant.png"]],
  "/wwv-stand": [
    ["/images/wwv-doek-slogan-v4.png", DOEK],
    ["/images/wwv-doek-tekstballon-v2.png", DOEK],
    ["/images/wwv-doek-bank-v3.png", DOEK],
    ["/images/wwv-doek-publiek.png", DOEK],
  ],
};

const ready = new Map(); // vasthouden, dan hoeft de browser ze niet opnieuw op te halen

/** Zet de bovenste foto's van een pagina klaar. Klaar = belofte die altijd afloopt. */
export function warmPage(path, priority = "low") {
  if (!ready.has(path)) {
    ready.set(
      path,
      Promise.all(
        (HEROES[path] ?? []).map(([src, sizes = DEFAULT_SIZES]) => {
          const img = new Image();
          const urls = imageUrls(src);
          img.fetchPriority = priority;
          img.sizes = sizes;
          img.srcset = urls.srcSet;
          img.src = urls.src;
          return img.decode().then(() => img, () => {});
        })
      )
    );
  }
  return ready.get(path);
}

/** Wacht tot de foto's die nu in beeld staan getekend kunnen worden, maar nooit langer dan max. */
export function visibleImagesReady(max) {
  const imgs = [...document.querySelectorAll("#smooth-wrapper main img")].filter((img) => {
    const b = img.getBoundingClientRect();
    return b.width && b.bottom > 0 && b.top < window.innerHeight && b.right > 0 && b.left < window.innerWidth;
  });
  return Promise.race([
    Promise.all(imgs.map((img) => img.decode().catch(() => {}))),
    new Promise((r) => setTimeout(r, max)),
  ]);
}
