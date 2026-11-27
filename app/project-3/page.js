import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import styles from "./Biljet.module.css";

export const metadata = {
  title: "€200 — Arek Verbakel",
};

export default function BiljetProject() {
  return (
    <>
      <article className={`container ${styles.wrap}`}>
        <div className={styles.dark}>
          <SplitReveal as="h1" className={styles.title}>
            €200
          </SplitReveal>

          <div className={styles.panel}>
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Jaar
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaYear}>
                  2025
                </SplitReveal>
              </div>

              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Diensten
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaValue}>
                  Kunst, bankbiljet
                </SplitReveal>
              </div>

              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Samenvatting
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaSummary}>
                  Samenvatting volgt binnenkort.
                </SplitReveal>
              </div>
            </div>

            <div className={styles.imageBlock}>
              <img
                src="/images/project-200.png"
                alt="€200 — bankbiljet ontwerp"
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
