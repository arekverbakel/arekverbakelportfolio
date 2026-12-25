/**
 * Gewone <img>, maar slimmer: Vercel maakt automatisch een kleinere, lichte
 * versie (WebP/AVIF) van de foto. Een telefoon krijgt een kleine versie,
 * een groot scherm een grote. Het origineel in /public/images blijft gewoon staan.
 *
 * Gebruik precies zoals <img>:  <Img src="/images/foto.png" alt="..." />
 * Pixelplaatje? Zet er raw bij: dan geen verkleinde versie, kleuren en randen blijven exact.
 * Optioneel: sizes="50vw" als de foto maar de helft van het scherm breed is.
 */
const WIDTHS = [640, 828, 1200, 1920];

export default function Img({ src, alt = "", sizes = "(min-width: 1280px) 1200px, 100vw", raw, ...rest }) {
  // Alleen eigen foto's uit /public kunnen worden verkleind
  if (raw || typeof src !== "string" || !src.startsWith("/") || /\.(svg|gif)$/i.test(src)) {
    return <img src={src} alt={alt} decoding="async" {...rest} />;
  }

  const url = (w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=80`;

  return (
    <img
      src={url(1920)}
      srcSet={WIDTHS.map((w) => `${url(w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      decoding="async"
      {...rest}
    />
  );
}
