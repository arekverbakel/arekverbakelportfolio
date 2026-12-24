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
          Ontwerpen vind ik het mooiste wat er is. Geef me een leeg vel en
          ik ben uren zoet: schetsen, schuiven en proberen tot het klopt, op
          papier en op het scherm. Het liefst maak ik iets wat ik nog nooit
          gemaakt heb. En daarna? Sporten.
        </SplitReveal>
      </div>
      <div className={styles.aboutPhoto}>
        <Img src="/images/profile.png" alt="Arek Verbakel" />
      </div>
    </section>
  );
}
