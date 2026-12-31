import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import OtherProjects from "@/components/OtherProjects";
import ServiceTags from "@/components/ServiceTags";
import styles from "./Smart.module.css";
import Img from "@/components/Img";

export const metadata = {
  title: "SMART — Arek Verbakel",
};

export default function SmartProject() {
  return (
    <>
      <article className={`container ${styles.wrap}`}>
        <ProjectIntro />
        <div className={styles.dark} data-intro="block">
          <h1 className={styles.title} data-intro="title">
            SMART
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
                  2026
                </p>
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Diensten
                </p>
                <ServiceTags items={["Logo", "Huisstijl", "Branding", "UX/UI", "Social content"]} />
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Samenvatting
                </p>
              <p className={styles.metaSummary} data-intro="value">
                  Smart is een marketingconsultant die ondernemers helpt om op
                  te vallen op social media. Voor dit merk maakte ik het logo
                  en de complete huisstijl, van kleurgebruik tot
                  visitekaartjes en posters. Het moest er professioneel
                  uitzien, maar ook persoonlijk blijven.
                </p>
              </div>
            </div>

            <div className={styles.imageBlock}>
              <Img priority src="/images/smart-poster.png" alt="SMART campagneposter" />
            </div>

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Als je anderen helpt om op te vallen, moet je dat zelf ook
                doen. Daar draait de hele huisstijl om: &ldquo;Stand Out. Be
                Smart.&rdquo; De stijl moest zakelijk genoeg zijn voor
                ondernemers, maar wel opvallen tussen alles wat er op social
                media voorbijkomt.
              </SplitReveal>
            </div>

            <div className={styles.imageBlock}>
              <Img
                src="/images/smart-logo-guide.png"
                alt="SMART logo-richtlijnen"
              />
            </div>
            <div className={styles.imageBlock}>
              <Img src="/images/smart-colors.png" alt="SMART kleurenpalet" />
            </div>
            <div className={styles.imageBlock}>
              <Img
                src="/images/smart-typography.png"
                alt="SMART lettertypes"
              />
            </div>
            <div className={styles.imageBlock}>
              <Img
                src="/images/smart-moodboard.png"
                alt="SMART moodboard en symbolen"
              />
            </div>
            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Details
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                In de S van het logo is een tekstballon met drie puntjes
                verwerkt. Die staat symbool voor hoe Smart communiceert, met
                klanten en online. De tekstballon komt overal terug, soms
                vervormd tot een hart of een klavertje, van visitekaartjes tot
                social media. Donkergroen en wit staan voor zakelijkheid en
                professionaliteit. Felgroen en felroze zorgen juist voor een
                vriendelijke, persoonlijke uitstraling die meteen opvalt. De
                drie lettertypes hebben elk een eigen rol: Nethead is modern
                en digitaal en Panel Sans is vrolijk en leest fijn bij langere
                teksten. Input Serif doet denken aan een oude typemachine en
                staat voor de traditionele methode waarmee Smart klanten laat
                groeien.
              </SplitReveal>
            </div>

            <div className={styles.imageBlock}>
              <Img
                src="/images/smart-website-diensten.png"
                alt="SMART website — diensten: video's en shorts, fotografie, social media beheer"
              />
            </div>

            {/* Laatste rij: telefoons links, visitekaartjes rechts (even hoog) */}
            <div className={styles.duo}>
              <div className={`${styles.imageBlock} ${styles.duoSquare}`}>
                <Img
                  src="/images/smart-telefoons-mockup.png"
                  alt="SMART social media mockups op telefoons"
                  sizes="(max-width: 640px) 100vw, 45vw"
                />
              </div>
              <div className={`${styles.imageBlock} ${styles.duoWide}`}>
                <Img
                  src="/images/smart-visitekaartjes-mockup.png"
                  alt="SMART visitekaartjes"
                  sizes="(max-width: 640px) 100vw, 55vw"
                />
              </div>
            </div>
          </div>
        </div>
      </article>

      <OtherProjects current="/smart" />

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </>
  );
}
