/**
 * Foto's op tijd laden: eerst wat je ziet, dan wat eraan komt.
 * 1. Kom je in de buurt van een foto, dan laadt hij meteen en wordt hij alvast
 *    uitgepakt. Zo staat hij er al als je er bent en hapert het scrollen niet.
 * 2. Is de pagina klaar, dan laadt de rest rustig één voor één op de achtergrond.
 * Zonder dit kwamen alle foto's tegelijk binnen en moest de bovenste op zijn beurt wachten.
 */
const NEAR = 1200; // px: zo ver van tevoren
const PAUSE = 120; // ms tussen twee foto's op de achtergrond

const waiting = new Set();
const targets = new Map(); // wat we in de gaten houden -> foto's die daarbij horen
let io = null;
let timer = 0;
let loading = false;

const idle = (cb) =>
  window.requestIdleCallback ? window.requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 50);

function load(img) {
  waiting.delete(img);
  img.loading = "eager";
  return img.decode().catch(() => {});
}

function observer() {
  if (io) return io;
  // Op de computer scrollt de pagina in #smooth-wrapper, zonder die root werkt de marge niet
  const root = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ? document.querySelector("#smooth-wrapper")
    : null;
  io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        targets.get(e.target)?.forEach(load);
        forget(e.target);
      }),
    { root, rootMargin: `${NEAR}px 0px` }
  );
  return io;
}

function forget(target) {
  io?.unobserve(target);
  targets.delete(target);
}

// Rest op de achtergrond, van boven naar beneden. Niet bij databesparing of heel traag internet.
function schedule() {
  const net = navigator.connection;
  if (net?.saveData || /2g/.test(net?.effectiveType ?? "")) return;
  clearTimeout(timer);
  timer = setTimeout(() => idle(next), PAUSE);
}
function next() {
  if (loading || document.readyState !== "complete") {
    if (!loading) window.addEventListener("load", schedule, { once: true });
    return;
  }
  const img = [...waiting].find((i) => i.isConnected && i.offsetWidth); // verborgen foto's overslaan
  if (!img) return;
  loading = true;
  load(img).then(() => {
    loading = false;
    schedule();
  });
}

/** Houdt een foto in de gaten. Geeft een opruim-functie terug. */
export function watchImage(img) {
  // data-samen: alle foto's hierin laden tegelijk (kaarten die zijwaarts voorbij schuiven)
  const target = img.closest("[data-samen]") ?? img;
  if (!targets.has(target)) {
    targets.set(target, new Set());
    observer().observe(target);
  }
  targets.get(target).add(img);
  waiting.add(img);
  schedule();
  return () => {
    waiting.delete(img);
    const group = targets.get(target);
    group?.delete(img);
    if (group && !group.size) forget(target);
  };
}
