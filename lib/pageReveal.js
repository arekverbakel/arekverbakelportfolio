/**
 * Seintje "de nieuwe pagina is nu echt te zien".
 * Tijdens de afscheur-overgang ligt het blaadje nog over de nieuwe pagina.
 * Animaties wachten met whenPageVisible() tot het blaadje wegvalt, zodat je
 * ze ook echt ziet (en ze niet half verstopt al afspelen).
 */
// Open je de homepagina, dan ligt eerst het zandlopertje eroverheen (Loader.js)
let transitioning = typeof window !== "undefined" && window.location.pathname === "/";

export function startPageTransition() {
  transitioning = true;
}

export function signalPageReveal() {
  if (!transitioning) return;
  transitioning = false;
  window.dispatchEvent(new Event("page:reveal"));
}

/** Roept cb aan zodra de pagina zichtbaar is. Geeft een opruim-functie terug. */
export function whenPageVisible(cb) {
  if (!transitioning) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener("page:reveal", handler, { once: true });
  return () => window.removeEventListener("page:reveal", handler);
}
