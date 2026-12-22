import gsap from "gsap";

/**
 * Telefoon: zolang je vinger over dit onderdeel wrijft, beweegt alleen het
 * effect en staat de pagina stil.
 *
 * Een korte, snelle veeg omhoog/omlaag scrollt de pagina wél (na het loslaten),
 * anders zou je vast komen te zitten op een grote foto.
 *
 * Geeft een opruim-functie terug.
 */
const FLICK_TIME = 260; // korter dan dit (ms) = snelle veeg
const FLICK_DISTANCE = 45; // minstens zo ver (px)

export function lockTouch(el) {
  const oldTouchAction = el.style.touchAction;
  el.style.touchAction = "none";

  let first = null;
  let last = null;
  let glide = null;

  const stopGlide = () => glide?.kill();

  const start = (e) => {
    const t = e.touches[0];
    first = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, time: e.timeStamp } : null;
    last = first;
  };

  const move = (e) => {
    if (e.cancelable) e.preventDefault(); // pagina blijft staan
    const t = e.touches[0];
    if (first) last = { x: t.clientX, y: t.clientY, time: e.timeStamp };
  };

  const end = (e) => {
    if (!first) return;
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const time = Math.max(e.timeStamp - first.time, 16);
    first = null;
    if (time > FLICK_TIME || Math.abs(dy) < FLICK_DISTANCE || Math.abs(dy) < Math.abs(dx) * 1.5) return;

    const distance = gsap.utils.clamp(-600, 600, (-dy / time) * 450 - dy);
    const pos = { y: window.scrollY };
    glide = gsap.to(pos, {
      y: pos.y + distance,
      duration: 0.9,
      ease: "power3.out",
      onUpdate: () => window.scrollTo(0, pos.y),
    });
  };

  const cancel = () => {
    first = null;
  };

  el.addEventListener("touchstart", start, { passive: true });
  el.addEventListener("touchmove", move, { passive: false });
  el.addEventListener("touchend", end);
  el.addEventListener("touchcancel", cancel);
  window.addEventListener("touchstart", stopGlide, { passive: true, capture: true });
  window.addEventListener("wheel", stopGlide, { passive: true });

  return () => {
    el.style.touchAction = oldTouchAction;
    stopGlide();
    el.removeEventListener("touchstart", start);
    el.removeEventListener("touchmove", move);
    el.removeEventListener("touchend", end);
    el.removeEventListener("touchcancel", cancel);
    window.removeEventListener("touchstart", stopGlide, { capture: true });
    window.removeEventListener("wheel", stopGlide);
  };
}
