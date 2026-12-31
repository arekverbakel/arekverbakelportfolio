import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

/** @type {import('next').NextConfig} */
// Links van de projecten: [map in app/, link op de site].
// Een link veranderen? Pas hem hier aan, in lib/projects.js en bij
// <OtherProjects current="..."> onderaan de projectpagina.
const LINKS = [
  ["/project-1", "/smart"],
  ["/project-2", "/studio-giftig"],
  ["/project-3", "/200-euro"],
  ["/project-4", "/bandit-bars"],
  ["/project-5", "/wwv-stand"],
];

// Breedte en hoogte van elke PNG in public/images, vanzelf uitgelezen bij het bouwen.
// Img.js houdt daarmee de juiste ruimte vrij, zodat de pagina niet verspringt.
const map = path.join(process.cwd(), "public/images");
const IMAGE_SIZES = {};
for (const file of existsSync(map) ? readdirSync(map) : []) {
  if (!file.endsWith(".png")) continue;
  const head = readFileSync(path.join(map, file)).subarray(0, 24);
  IMAGE_SIZES[`/images/${file}`] = [head.readUInt32BE(16), head.readUInt32BE(20)];
}

const MONTH = 60 * 60 * 24 * 30; // seconden

const nextConfig = {
  env: { IMAGE_SIZES: JSON.stringify(IMAGE_SIZES) },
  // Verkleinde foto's een maand bewaren in plaats van 1 minuut.
  // Nieuwe foto? Geef hem een nieuwe bestandsnaam, anders blijft de oude staan.
  images: { minimumCacheTTL: MONTH },
  // Video's en iconen bewaart de browser zelf ook (zelfde regel: nieuwe versie = nieuwe naam)
  async headers() {
    return ["/videos/:file*", "/images/iconen/:file*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: `public, max-age=${MONTH}` }],
    }));
  },
  // Klaargezette pagina's een uur bewaren (standaard 5 minuten), zie PageTransition.js
  experimental: { staleTimes: { static: 3600 } },
  // De nieuwe link laat de pagina uit de map zien
  async rewrites() {
    return LINKS.map(([map, link]) => ({ source: link, destination: map }));
  },
  // Oude links (/project-1 enz.) sturen door naar de nieuwe
  async redirects() {
    return LINKS.map(([map, link]) => ({ source: map, destination: link, permanent: false }));
  },
};

export default nextConfig;
