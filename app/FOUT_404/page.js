import ErrorVideo from "../binnenkort/ErrorVideo";

export const metadata = {
  title: "404 — Arek Verbakel",
};

// Zwarte balken van de browser op de telefoon
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

// Pagina achter de laatste projectkaart ("Meer binnenkort"), in 404-stijl.
// BEWUST een doodlopend eind (Areks keuze): geen header, footer, kaarten of
// links. Alleen de terugknop van de browser of telefoon brengt je terug.
// Het verbergen van header en footer staat in app/globals.css ([data-doodlopend]).
export default function FoutPage() {
  return <ErrorVideo />;
}
