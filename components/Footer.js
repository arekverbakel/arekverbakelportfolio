import FooterWordmark from "./FooterWordmark";
import TransitionLink from "./TransitionLink";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.wrap}`}>
        {/* Groot watermerk op de achtergrond, glas-blokken zweven erover */}
        <FooterWordmark />

        <div className={styles.grid}>
          <TransitionLink href="/" className={`${styles.glass} ${styles.home}`}>
            <span>Home</span>
          </TransitionLink>
          <TransitionLink
            href="/portfolio"
            className={`${styles.glass} ${styles.portfolio}`}
          >
            <span>Portfolio</span>
          </TransitionLink>
          <TransitionLink
            href="/over-mij"
            className={`${styles.glass} ${styles.overMij}`}
          >
            <span>Over mij</span>
          </TransitionLink>
          <a
            href="mailto:arekverbakelbusiness@gmail.com"
            className={`${styles.glass} ${styles.contact}`}
          >
            <span>Contact</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
