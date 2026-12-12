import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import Img from "@/components/Img";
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
                  Bandit Bars is een zelf bedacht merk voor een vitamine- en
                  proteïnereep. Met de slogan &ldquo;Steelt je honger&rdquo; en
                  een warm verloop van dieprood naar oranje laat de verpakking
                  in één oogopslag zien waar de reep voor staat: veel smaak en
                  veel energie.
                </p>
              </div>
            </div>

            {/* Eerste foto: de reep */}
            <div className={`${styles.imageBlock} ${styles.hero}`}>
              <Img src="/images/project-bandit-bars.png" alt="Bandit Bars — verpakking van de aardbeienreep" />
            </div>

            {/* Tekst 1 */}
            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Hier komt het verhaal achter Bandit Bars: waarom je dit merk
                hebt bedacht, voor wie de reep is en hoe je op de naam en de
                slogan bent gekomen.
              </SplitReveal>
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
