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

const nextConfig = {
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
