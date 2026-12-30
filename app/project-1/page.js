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
                  Smart is een marketing consultant die ondernemers helpt om
                  op een slimme, authentieke en effectieve manier zichtbaar
                  te worden op social media. Voor dit merk ontwikkelde ik een
                  complete visuele identiteit die professionaliteit
                  uitstraalt zonder afstandelijk te worden. Het ontwerp is
                  helder, modern en vriendelijk precies zoals Smart zelf
                  opereert: strategisch sterk, maar altijd persoonlijk.
                </p>
              </div>
            </div>

            <div className={styles.imageBlock}>
              <Img src="/images/smart-poster.png" alt="SMART campagneposter" />
            </div>

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Smart wil opvallen in een wereld vol standaard
                marketingpraatjes. Daarom draait de huisstijl om één
                belofte: &ldquo;Stand Out. Be Smart.&rdquo; Het logo is een S
                die tegelijk een tekstballon is, met drie puntjes alsof er
                net iets slims gezegd gaat worden. Zo vertelt het logo meteen
                waar Smart voor staat: communicatie, maar dan slimmer.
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
                Uit de vorm van de S ontstond een patroon dat terugkomt op
                visitekaartjes, posters en social media. Het donkergroen
                zorgt voor rust en vertrouwen, het felroze en lichtgroen voor
                energie. Een typemachine-letter geeft de teksten een eerlijk,
                persoonlijk gevoel. Alles is gemaakt om op elk formaat te
                werken: van een klein profielplaatje tot een complete
                website met de diensten van Smart.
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
