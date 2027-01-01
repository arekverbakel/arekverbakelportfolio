import FooterMotion, { Wordmark } from "./FooterWordmark";
import { ContactButton } from "./ContactMenu";
import TransitionLink from "./TransitionLink";
import styles from "./Footer.module.css";

// Glas van een blok, met de wazige naam erin
const Glass = () => (
  <span className={styles.pane} aria-hidden="true">
    <Wordmark blur />
  </span>
);

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.wrap}`}>
        {/* Groot watermerk op de achtergrond, glas-blokken zweven erover */}
        <FooterMotion />
        <Wordmark />

        <div className={styles.grid}>
          <TransitionLink href="/" className={`${styles.glass} ${styles.home}`}>
            <Glass />
            <span className={styles.label}>Home</span>
          </TransitionLink>
          <TransitionLink
            href="/portfolio"
            className={`${styles.glass} ${styles.portfolio}`}
          >
            <Glass />
            <span className={styles.label}>Portfolio</span>
          </TransitionLink>
          <TransitionLink
            href="/over-mij"
            className={`${styles.glass} ${styles.overMij}`}
          >
            <Glass />
            <span className={styles.label}>Over mij</span>
          </TransitionLink>
          <ContactButton className={`${styles.glass} ${styles.contact}`}>
            <Glass />
            <span className={styles.label}>Contact</span>
          </ContactButton>
        </div>
      </div>
    </footer>
  );
}
