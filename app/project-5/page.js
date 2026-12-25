import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import OtherProjects from "@/components/OtherProjects";
import ServiceTags from "@/components/ServiceTags";
import BeforeAfter from "@/components/BeforeAfter";
import styles from "./Vindkracht13.module.css";
import Img from "@/components/Img";

export const metadata = {
  title: "WWV Stand — Arek Verbakel",
};

const DOEKEN = [
  { src: "/images/wwv-doek-slogan.png", alt: "Doek met slogan en rode windzak" },
  { src: "/images/wwv-doek-tekstballon.png", alt: "Doek met tekstballon: van strategie tot scoren" },
  { src: "/images/vindkracht13-bank-na.png", alt: "Doek met het team op de spelersbank" },
  { src: "/images/vindkracht13-publiek.png", alt: "Doek met juichend publiek en een rode fakkel" },
];

export default function Vindkracht13Project() {
  return (
    <>
      <article className={`container ${styles.wrap}`}>
        <ProjectIntro />
        <div className={styles.dark} data-intro="block">
          <h1 className={styles.title} data-intro="title">
            WWV STAND
          </h1>

          {/* Grijs paneel: bevat zowel het metablok als alle afbeeldingen,
              zo staat het ook in Figma (niet los ervan). */}
          <div className={styles.panel} data-intro="panel">
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Jaar
                </p>
                <p className={styles.metaYear} data-intro="value">
                  2024
                </p>
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Diensten
                </p>
                <ServiceTags items={["Beursstand", "Beeldbewerking", "Grootformaat print"]} />
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Samenvatting
                </p>
              <p className={styles.metaSummary} data-intro="value">
                  Tijdens mijn stage bij marketingbureau Vindkracht13 werkte
                  ik mee aan het ontwerp van hun stand voor de Webwinkel
                  Vakdagen (WWV). Ruwe AI-beelden bewerkte ik in Photoshop tot
                  geloofwaardige foto&rsquo;s op doeken tot zes meter breed,
                  helemaal in de stijl van het bedrijf.
                </p>
              </div>
            </div>

            {/* De vier doeken van de stand: links de zijwand, rechts de achterwand */}
            <div className={styles.quad}>
              {DOEKEN.map((doek) => (
                <div key={doek.src} className={styles.imageBlock}>
                  <Img src={doek.src} alt={doek.alt} sizes="(max-width: 640px) 60vw, (min-width: 1280px) 700px, 60vw" />
                </div>
              ))}
            </div>

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Van strategie tot scoren: de hele stand draait om voetbal. Op
                de ene wand zit het team gespannen op de bank, op de andere
                barst het publiek los. Je stapt vanuit de drukte van de beurs
                zo het stadion van Vindkracht13 binnen.
              </SplitReveal>
            </div>

            {/* Sleep de lijn: vroege versie links, eindversie rechts */}
            <BeforeAfter
              before="/images/vindkracht13-bank-voor.png"
              after="/images/vindkracht13-bank-na.png"
              alt="Spelersbank van Vindkracht13, voor en na de bewerking"
            />

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Details
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                De AI-beelden waren nog lang niet klaar om te printen. Ik zette
                logo&rsquo;s en rugnummers op shirts, sokken en stoelen,
                bouwde onderdelen opnieuw op en maakte gezichten,
                verhoudingen en licht realistischer. Op dit formaat zie je
                elk foutje terug, dus elk detail telde. Daarna hielp ik ook
                mee met het opbouwen en afbreken van de stand.
              </SplitReveal>
            </div>

            <div className={styles.imageBlock}>
              <Img src="/images/vindkracht13-publiek.png" alt="Vindkracht13 — juichend publiek met een rode fakkel, zes meter breed" />
            </div>

            {/* De echte stand: opbouwen links, tijdens de beurs rechts */}
            <div className={styles.duo}>
              <div className={`${styles.imageBlock} ${styles.duoTall}`}>
                <Img
                  src="/images/vindkracht13-stand-opbouw-v2.png"
                  alt="De stand van Vindkracht13 tijdens het opbouwen"
                  sizes="(max-width: 640px) 100vw, 30vw"
                />
              </div>
              <div className={`${styles.imageBlock} ${styles.duoWide}`}>
                <Img
                  src="/images/vindkracht13-stand-beurs-v2.png"
                  alt="De stand van Vindkracht13 met bezoekers op de Webwinkel Vakdagen"
                  sizes="(max-width: 640px) 100vw, 70vw"
                />
              </div>
            </div>
          </div>
        </div>
      </article>

      <OtherProjects current="/project-5" />

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </>
  );
}
