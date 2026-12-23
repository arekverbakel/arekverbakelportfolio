import gsap from "gsap";

/**
 * Bewegen via de grafische chip (element.animate) in plaats van via GSAP.
 * GSAP rekent elk beeldje zelf uit: is de telefoon even druk, dan hapert het.
 * Deze animaties krijgen het hele verloop vooraf mee en lopen daarna vanzelf door.
 *
 * De snelheidscurve komt rechtstreeks uit GSAP ("expo.out", "power3.out", ...),
 * dus de beweging is precies dezelfde.
 *
 * pose(p) geeft de stijl bij voortgang p (0 = begin, 1 = eind).
 * Tijden in seconden. Geeft de Animation terug.
 */
const STEPS = 60;

export function chipAnimate(el, pose, { duration, ease, delay = 0 }) {
  const curve = gsap.parseEase(ease);
  const frames = Array.from({ length: STEPS + 1 }, (_, i) => pose(i === STEPS ? 1 : curve(i / STEPS)));
  return el.animate(frames, { duration: duration * 1000, delay: delay * 1000, fill: "both" });
}

/** Animatie klaar → eindstand gewoon als stijl neerzetten en de laag opruimen. */
export function settle(animation, el, style) {
  animation.finished
    .then(() => {
      Object.assign(el.style, style);
      animation.cancel();
    })
    .catch(() => {}); // afgebroken: niks doen
}
