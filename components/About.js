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
          Creëren is wat ik doe. Digitaal, op papier, of ergens daartussen.
          Ik zoek constant naar nieuwe vormen en ideeën die mijn werk sterker
          maken. Energie haal ik uit bedenken, maken en oplossen. Het liefst
          iets dat ik nog moet ontdekken.
        </SplitReveal>
      </div>
      <div className={styles.aboutPhoto}>
        <Img src="/images/profile.png" alt="Arek Verbakel" />
      </div>
    </section>
  );
}
