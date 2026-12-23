import SplitReveal from "./SplitReveal";
import Img from "./Img";
import styles from "./About.module.css";

/**
 * Tekst over mij met foto ernaast. Staat op Over mij én op home:
 * tekst of foto hier aanpassen = op allebei de pagina's aangepast.
 * Alleen de titel verschilt per pagina.
 */
export default function About({ title }) {
  return (
    <section className={`container ${styles.about}`}>
      <div className={styles.aboutText}>
        <SplitReveal as="h2">{title}</SplitReveal>
        <SplitReveal as="p">
          Ontwerpen is echt mijn passie. Ik word enthousiast van het
          bedenken en creëren van nieuwe ideeën, zowel digitaal als op
          papier. Ik vind het geweldig om te experimenteren met vormen en
          stijlen. In mijn vrije tijd sport ik ook graag.
        </SplitReveal>
      </div>
      <div className={styles.aboutPhoto}>
        <Img src="/images/profile-v2.png" alt="Arek Verbakel" />
      </div>
    </section>
  );
}
