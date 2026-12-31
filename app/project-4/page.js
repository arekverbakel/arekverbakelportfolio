import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import OtherProjects from "@/components/OtherProjects";
import ServiceTags from "@/components/ServiceTags";
import DayNight, { DayNightImg, DayNightButton } from "@/components/DayNight";
import DtpViewer from "@/components/DtpViewer";
import styles from "./BanditBars.module.css";

export const metadata = {
  title: "Bandit Bars — Arek Verbakel",
};

// BEGINNETJE — teksten zijn een eerste opzet, pas ze gerust aan.
export default function BanditBarsProject() {
  return (
    <DayNight>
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
                <ServiceTags items={["Verpakking", "Branding", "DTP", "Mock-up", "Social content"]} />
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
              <DayNightImg
                src="/images/bandit-bars-reep-voorkant.png"
                nightSrc="/images/bandit-bars-reep-voorkant-nacht.png"
                alt="Bandit Bars — voorkant van de verpakking op een bordeauxrode achtergrond"
                nightAlt="Bandit Bars Hot Pepper — voorkant van de paarse verpakking op een lila achtergrond"
              />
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
                <DayNightImg
                  src="/images/bandit-bars-insta-post.png"
                  nightSrc="/images/bandit-bars-insta-post-nacht-v5.png"
                  alt="Bandit Bars — Instagram-post met de voedingswaarden"
                  nightAlt="Bandit Bars Hot Pepper — Instagram-post met de voedingswaarden in nachtkleuren"
                  sizes="(max-width: 640px) 50vw, 45vw"
                />
              </div>
              <div className={`${styles.imageBlock} ${styles.duoItem}`}>
                <DayNightImg
                  src="/images/bandit-bars-man-met-reep.png"
                  nightSrc="/images/bandit-bars-man-met-reep-nacht.png"
                  alt="Bandit Bars — man houdt een aangebeten reep vast"
                  nightAlt="Bandit Bars Hot Pepper — man houdt een aangebeten reep vast"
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
                volledig uitgewerkt, met voor- en achterkant, snijtekens,
                vouwlijnen, afloop en een kleurbalk. Klik op de printer om het
                drukbestand te bekijken.
              </SplitReveal>
            </div>

            {/* Het hele verpakkingsontwerp, plat */}
            <div className={`${styles.imageBlock} ${styles.design}`}>
              <DayNightImg
                src="/images/bandit-bars-ontwerp-original-v3.png"
                nightSrc="/images/bandit-bars-ontwerp-hot-pepper-v3.png"
                alt="Bandit Bars — volledig verpakkingsontwerp van de smaak Original, met voor- en achterkant"
                nightAlt="Bandit Bars — volledig verpakkingsontwerp van de smaak Hot Pepper, met voor- en achterkant"
              />
            </div>

            {/* Laatste foto, met het knopje naar het drukbestand (DTP) */}
            <div className={`${styles.imageBlock} ${styles.last}`}>
              <DayNightImg
                src="/images/bandit-bars-verpakkingsmachine.png"
                nightSrc="/images/bandit-bars-verpakkingsmachine-nacht.png"
                alt="Bandit Bars — bedrukte folie op een verpakkingsmachine, met twee repen ervoor"
                nightAlt="Bandit Bars Hot Pepper — bedrukte paarse folie op een verpakkingsmachine, met twee repen ervoor"
              />
              <DtpViewer
                src="/images/bandit-bars-dtp-v3.png"
                alt="Bandit Bars — drukbestand van Hot Pepper en Original met snijtekens, vouwlijnen, afloop en kleurbalk"
              />
            </div>

            {/* Wisselt alle foto's tussen Original (dag) en Hot Pepper (nacht) */}
            <DayNightButton toNight="Probeer de nachtversie" toDay="Terug naar de dagversie" />
          </div>
        </div>
      </article>

      <OtherProjects current="/bandit-bars" />

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </DayNight>
  );
}
