import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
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
        <div className={styles.dark}>
          <SplitReveal as="h1" className={styles.title}>
            BANDIT BARS
          </SplitReveal>

          <div className={styles.panel}>
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Jaar
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaYear}>
                  2026
                </SplitReveal>
              </div>

              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Diensten
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaValue}>
                  Verpakkingsontwerp, branding, mock-up
                </SplitReveal>
              </div>

              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Samenvatting
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaSummary}>
                  Bandit Bars is een zelf bedacht merk voor een vitamine- en
                  proteïnereep. Met de slogan &ldquo;Steelt je honger&rdquo; en
                  een warm verloop van dieprood naar oranje laat de verpakking
                  in één oogopslag zien waar de reep voor staat: veel smaak en
                  veel energie.
                </SplitReveal>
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
