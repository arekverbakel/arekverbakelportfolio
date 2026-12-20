import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import Img from "@/components/Img";
import DtpViewer from "@/components/DtpViewer";
import styles from "./BanditBars.module.css";

export const metadata = {
  title: "Bandit Bars — Arek Verbakel",
};

// BEGINNETJE — teksten zijn een eerste opzet, pas ze gerust aan.
export default function BanditBarsProject() {
  return (
    <>
      <article className={`container ${styles.wrap}`}>
        <ProjectIntro />
        <div className={styles.dark} data-intro="block">
          <h1 className={styles.title} data-intro="title">
            BANDIT BARS
          </h1>

          <div className={styles.panel} data-intro="panel">
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Jaar
                </p>
                <p className={styles.metaYear} data-intro="value">
                  2026
                </p>
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Diensten
                </p>
                <p className={styles.metaValue} data-intro="value">
                  Verpakkingsontwerp, branding, mock-up
                </p>
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Samenvatting
                </p>
                <p className={styles.metaSummary} data-intro="value">
                  Bandit Bars is een zelf bedacht merk voor een proteïnereep
                  van beef jerky. De naam, de dollar in het logo en het
                  woestijnlandschap bij zonsondergang geven de verpakking een
                  stoer wildwestgevoel. De voedingswaarden staan groot en
                  duidelijk in beeld, zodat je in één oogopslag ziet wat je
                  krijgt: veel eiwit, weinig suiker.
                </p>
              </div>
            </div>

            {/* Eerste foto: de reep */}
            <div className={`${styles.imageBlock} ${styles.hero}`}>
              <Img src="/images/bandit-bars-reep-voorkant.png" alt="Bandit Bars — voorkant van de verpakking op een bordeauxrode achtergrond" />
            </div>

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Bandit Bars ziet eruit als een stel bandieten, maar neemt zijn
                ingrediënten serieus. Dat idee zit in alles: &ldquo;We steal
                your hunger, not your health.&rdquo; Waar andere repen hun
                kleine lettertjes liever verstoppen, vertelt deze verpakking
                gewoon eerlijk wat erin zit. Een boef die niets te verbergen
                heeft.
              </SplitReveal>
            </div>

            {/* Twee foto's naast elkaar, allebei even groot */}
            <div className={styles.duo}>
              <div className={`${styles.imageBlock} ${styles.duoItem}`}>
                <Img
                  src="/images/bandit-bars-insta-post.png"
                  alt="Bandit Bars — Instagram-post met de voedingswaarden"
                  sizes="(max-width: 640px) 50vw, 45vw"
                />
              </div>
              <div className={`${styles.imageBlock} ${styles.duoItem}`}>
                <Img
                  src="/images/bandit-bars-man-met-reep.png"
                  alt="Bandit Bars — man houdt een aangebeten reep vast"
                  sizes="(max-width: 640px) 50vw, 45vw"
                />
              </div>
            </div>

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Details
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Er zijn twee smaken, met hetzelfde landschap op een ander
                moment van de dag: Original in de warme woestijnzon en Hot
                Pepper in het paars van de nacht. Zo herken je de smaak
                meteen, maar blijft het duidelijk één merk. De verpakking is
                helemaal uitgewerkt, met voor- en achterkant, snijlijnen,
                vouwlijnen en afloop. Klik op de printer om het drukbestand
                te bekijken.
              </SplitReveal>
            </div>

            {/* Het hele verpakkingsontwerp, plat */}
            <div className={`${styles.imageBlock} ${styles.design}`}>
              <Img
                src="/images/bandit-bars-ontwerp-original.png"
                alt="Bandit Bars — volledig verpakkingsontwerp van de smaak Original, met voor- en achterkant"
              />
            </div>

            {/* Laatste foto, met het knopje naar het drukbestand (DTP) */}
            <div className={`${styles.imageBlock} ${styles.last}`}>
              <Img
                src="/images/bandit-bars-verpakkingsmachine.png"
                alt="Bandit Bars — bedrukte folie op een verpakkingsmachine, met twee repen ervoor"
              />
              <DtpViewer
                src="/images/bandit-bars-dtp.png"
                alt="Bandit Bars — drukbestand van Hot Pepper en Original met snij-, vouw- en aflooplijnen"
              />
            </div>
          </div>
        </div>
      </article>

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </>
  );
}
