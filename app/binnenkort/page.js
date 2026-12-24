import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import OtherProjects from "@/components/OtherProjects";
import ErrorVideo from "./ErrorVideo";
import styles from "./Binnenkort.module.css";

export const metadata = {
  title: "Meer binnenkort — Arek Verbakel",
};

// Pagina achter de laatste projectkaart ("Meer binnenkort"), in 404-stijl.
export default function BinnenkortPage() {
  return (
    <>
      <ErrorVideo />

      <OtherProjects current="/binnenkort" />

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </>
  );
}
