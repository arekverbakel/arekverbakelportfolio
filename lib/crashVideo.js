/**
 * Bestanden van de 404-pagina (app/FOUT_404).
 * Nieuwe video? Geef hem een nieuwe bestandsnaam, anders blijft de oude in de cache.
 */
export const FILES = {
  computer: {
    intro: "/videos/404-computer-intro-v4.mp4",
    loop: "/videos/404-computer-loop-v4.mp4",
    first: "/images/404-computer-begin-v2.png",
  },
  telefoon: {
    intro: "/videos/404-telefoon-intro-v2.mp4",
    loop: "/videos/404-telefoon-loop-v2.mp4",
    first: "/images/404-telefoon-begin-v2.png",
  },
};

// Staand scherm = telefoonversie, liggend = computerversie
export const PORTRAIT = "(orientation: portrait)";
export const currentKind = () => (window.matchMedia(PORTRAIT).matches ? "telefoon" : "computer");

export const posterUrl = (kind) => `/_next/image?url=${encodeURIComponent(FILES[kind].first)}&w=1920&q=80`;

// Eerste beeld alvast ophalen. De overgang naar deze pagina is een harde klap
// zonder blaadje, dus het beeld moet er meteen staan (anders eerst zwart).
let poster = null;
export function preloadCrashPage() {
  if (poster) return;
  poster = new Image();
  poster.src = posterUrl(currentKind());
}
