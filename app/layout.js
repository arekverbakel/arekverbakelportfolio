import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import ContactMenu from "@/components/ContactMenu";
import Loader from "@/components/Loader";
import PageTransition from "@/components/PageTransition";

// Inter, in de 3 gewichten die je gebruikt: Regular / Semi Bold / Bold
// Zelf gehost (app/fonts) i.p.v. Google Fonts, zodat de build niet meer
// afhangt van Google tijdens het deployen.
const inter = localFont({
  src: [
    { path: "./fonts/Inter-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Inter-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Inter-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

// Webproject van Adobe Fonts (voor Lores 15 in de diensten-blokjes).
// Laadt het niet, dan worden de blokjes gewoon in Inter getoond.
const ADOBE_FONTS_ID = "sjc2ukc";
// Ophalen zonder dat de pagina erop wacht: is Adobe traag, dan staat je site er toch al.
const LOAD_ADOBE = `(function(){var l=document.createElement("link");l.rel="stylesheet";l.media="print";l.onload=function(){l.media="all"};l.href="https://use.typekit.net/${ADOBE_FONTS_ID}.css";document.head.appendChild(l)})()`;

export const metadata = {
  title: "Arek Verbakel — Mediavormgever",
  description:
    "Portfolio van Arek Verbakel, mediavormgever. Logo, branding, huisstijl, UX/UI en social content.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl" className={inter.variable}>
      <body>
        {ADOBE_FONTS_ID ? <script dangerouslySetInnerHTML={{ __html: LOAD_ADOBE }} /> : null}
        <Loader />
        <PageTransition>
          <Header />
          <SmoothScroll>
            <main>{children}</main>
            <Footer />
          </SmoothScroll>
        </PageTransition>
        <ContactMenu />
      </body>
    </html>
  );
}
