import FooterMotion, { Wordmark } from "./FooterWordmark";
import TransitionLink from "./TransitionLink";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.wrap}`}>
        {/* Groot watermerk op de achtergrond, glas-blokken zweven erover */}
        <FooterMotion />
        <Wordmark />

        <div className={styles.grid}>
          <TransitionLink href="/" className={`${styles.glass} ${styles.home}`}>
            <Wordmark blur />
            <span className={styles.label}>Home</span>
          </TransitionLink>
          <TransitionLink
            href="/portfolio"
            className={`${styles.glass} ${styles.portfolio}`}
          >
            <Wordmark blur />
            <span className={styles.label}>Portfolio</span>
          </TransitionLink>
          <TransitionLink
            href="/over-mij"
            className={`${styles.glass} ${styles.overMij}`}
          >
            <Wordmark blur />
            <span className={styles.label}>Over mij</span>
          </TransitionLink>
          <a
            href="mailto:arekverbakelbusiness@gmail.com"
            className={`${styles.glass} ${styles.contact}`}
          >
            <Wordmark blur />
            <span className={styles.label}>Contact</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
