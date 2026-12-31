/**
 * Adressen van de verkleinde versies van een foto. Op één plek, zodat het klaarzetten
 * (lib/pageHeroes.js) altijd precies dezelfde versie ophaalt als de pagina zelf.
 */
const WIDTHS = [640, 828, 1080, 1200, 1920];
export const DEFAULT_SIZES = "(min-width: 1280px) 1200px, 100vw";
export const CARD_SIZES = "(max-width: 640px) 100vw, 50vw"; // projectkaarten

const url = (src, w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=80`;

export const imageUrls = (src) => ({
  src: url(src, 1920),
  srcSet: WIDTHS.map((w) => `${url(src, w)} ${w}w`).join(", "),
});
