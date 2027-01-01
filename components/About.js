import SplitReveal from "./SplitReveal";
import Img from "./Img";
import styles from "./About.module.css";

/**
 * Tekst over mij met foto ernaast. Staat op Over mij én op home:
 * tekst of foto hier aanpassen = op allebei de pagina's aangepast.
 */
export default function About() {
  return (
    <section className={`container ${styles.about}`} data-rustig>
      <div className={styles.aboutText}>
        <SplitReveal as="h2">WIE IS DIE MEDIAVORMGEVER?</SplitReveal>
        <SplitReveal as="p">
          {/* Elke zin apart: op de telefoon begint hij op een nieuwe regel */}
          <span className={styles.sentence}>Creëren is wat ik doe.</span>{" "}
          <span className={styles.sentence}>Digitaal, op papier, of ergens daartussen.</span>{" "}
          <span className={styles.sentence}>Ik zoek constant naar nieuwe vormen en ideeën die mijn werk sterker maken.</span>{" "}
          <span className={styles.sentence}>Energie haal ik uit bedenken, maken en oplossen.</span>{" "}
          <span className={styles.sentence}>Het liefst iets dat ik nog moet ontdekken.</span>
        </SplitReveal>
      </div>
      <div className={styles.aboutPhoto}>
        <Img src="/images/profile.png" alt="Arek Verbakel" />
      </div>
    </section>
  );
}
