import SplitReveal from "./SplitReveal";
import Img from "./Img";
import styles from "./About.module.css";

/**
 * Tekst over mij met foto ernaast. Staat op Over mij én op home:
 * tekst of foto hier aanpassen = op allebei de pagina's aangepast.
 */
export default function About() {
  return (
    <section className={`container ${styles.about}`}>
      <div className={styles.aboutText}>
        <SplitReveal as="h2">WIE IS DIE MEDIAVORMGEVER?</SplitReveal>
        <SplitReveal as="p">
          Ik ben Arek en ontwerpen is echt mijn passie. Ik word enthousiast
          van het bedenken en maken van nieuwe ideeën, zowel digitaal als op
          papier. Daarbij experimenteer ik graag met vormen en stijlen. In
          mijn vrije tijd ben ik vaak aan het sporten.
        </SplitReveal>
      </div>
      <div className={styles.aboutPhoto}>
        <Img src="/images/profile.png" alt="Arek Verbakel" />
      </div>
    </section>
  );
}
