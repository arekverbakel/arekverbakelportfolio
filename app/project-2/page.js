import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import OtherProjects from "@/components/OtherProjects";
import ServiceTags from "@/components/ServiceTags";
import styles from "./Herman.module.css";
import Img from "@/components/Img";
import LiquidReveal from "./LiquidReveal";

export const metadata = {
  title: "Herman — Arek Verbakel",
};

const GALLERY = [
  { src: "/images/herman-voorbeeld-studio.png", alt: "Herman — studio, aan het werk" },
  { src: "/images/herman-schets-1.png", alt: "Herman — schets 1" },
  { src: "/images/herman-schets-2.png", alt: "Herman — schets 2" },
  { src: "/images/herman-schets-3.png", alt: "Herman — schets 3" },
  { src: "/images/herman-schets-4.png", alt: "Herman — schets 4" },
  { src: "/images/herman-schets-5.png", alt: "Herman — schets 5" },
  // desktopOnly: alleen zichtbaar op desktop, verborgen op mobiel
  { src: "/images/herman-schets-6.png", alt: "Herman — schets 6", desktopOnly: true },
  { src: "/images/herman-schets-8.png", alt: "Herman — schets 8" },
];

function renderImage(img) {
  return (
    <div
      className={`${styles.imageBlock} ${img.desktopOnly ? styles.desktopOnly : ""}`}
      key={img.src}
    >
      {/* sizes = zo breed staat de foto echt op de pagina, zodat er geen te grote versie wordt geladen */}
      <Img
        src={img.src}
        alt={img.alt}
        sizes={`(max-width: 640px) ${img.desktopOnly ? "1px" : "calc(100vw - 70px)"}, (min-width: 1280px) 580px, 45vw`}
      />
    </div>
  );
}

export default function HermanProject() {
  return (
    <>
      <article className={`container ${styles.wrap}`}>
        <ProjectIntro />
        <div className={styles.dark} data-intro="block">
          <h1 className={styles.title} data-intro="title">
            Herman
          </h1>

          <div className={styles.panel} data-intro="panel">
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Jaar
                </p>
                <p className={styles.metaYear} data-intro="value">
                  2025
                </p>
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Diensten
                </p>
                <ServiceTags items={["Streetart", "Anatomie", "Realisme", "Schildjestechniek", "Licht & schaduw"]} />
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Samenvatting
                </p>
                <p className={styles.metaSummary} data-intro="value">
                  Voor dit stageproject bij Studio Giftig ontwikkelde ik een groot
                  wandwerk rond een anatomisch skelet als uitgangspunt. Met
                  behulp van een grid-transfertechniek werd de compositie
                  stap voor stap opgebouwd: van ruwe schets tot volledig
                  spraygeschilderde schedel. Het proces stond centraal net
                  zoveel als het eindresultaat.
                </p>
              </div>
            </div>

            {/* Foto 1 en 2 */}
            <div className={styles.grid}>
              {/* Foto 1: waterdruppel onthult de pixelart-Herman */}
              <div className={styles.imageBlock}>
                <LiquidReveal
                  src={GALLERY[0].src}
                  alt={GALLERY[0].alt}
                  animation="/images/herman-pixel-animatie.png"
                >
                  Beweeg hier overheen
                </LiquidReveal>
              </div>
              {GALLERY.slice(1, 2).map(renderImage)}
            </div>

            {/* Tekst 1 */}
            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Tijdens mijn stage bij Studio Giftig daagden ze me uit om een zo
                gaaf en gedetailleerd mogelijk werk te maken, met dezelfde
                technieken die zij zelf gebruiken. Mijn eerste idee was een
                bloem, maar dat vonden de heren van Studio Giftig veel te
                simpel. Zij kwamen met Herman: het skelet dat ze gebruiken om
                houdingen en lichtinval te bepalen voor hun eigen
                muurschilderingen. Een toepasselijk onderwerp, en meteen ook de
                naam van dit werk.
              </SplitReveal>
            </div>

            {/* Foto 3 t/m 8 */}
            <div className={styles.grid}>
              {GALLERY.slice(2).map(renderImage)}
            </div>

            {/* Tekst 2 */}
            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Details
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Ik heb het ontwerp eerst in Photoshop voorbereid met een raster
                en filters, en het daarna volledig met spuitbussen op hout
                uitgewerkt. Met de schildjestechniek die ik bij Studio Giftig
                leerde, kon ik extreem fijne lijnen maken, zonder kwast of
                penseel. Na vier volledige werkdagen stond er een realistische,
                gedetailleerde Herman die mijn eigen verwachtingen overtrof.
                Het bewijs dat ik ook buiten de digitale wereld dezelfde
                precisie en aandacht voor detail kan toepassen, en een van mijn
                favoriete werken tot nu toe.
              </SplitReveal>
            </div>

            <div className={styles.imageBlock}>
              <Img
                src="/images/herman-museum-v2.png"
                alt="Herman — eindresultaat"
              />
            </div>
          </div>
        </div>
      </article>

      <OtherProjects current="/studio-giftig" />

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </>
  );
}
