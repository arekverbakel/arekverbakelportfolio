import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectCard from "@/components/ProjectCard";
import HeroTitle from "@/components/HeroTitle";
import { ShowreelSpot, ShowreelPhone, ShowreelGrow } from "@/components/Showreel";
import { PROJECTS } from "@/lib/projects";
import styles from "./Home.module.css";
import SkillGrid from "@/components/SkillGrid";
import Services from "@/components/Services";
import About from "@/components/About";

// Homepage toont alleen de eerste 2 projecten (zo staat het in Figma) —
// de volledige lijst (incl. "meer binnenkort") staat op /portfolio.
const PREVIEW_PROJECTS = PROJECTS.slice(0, 2);

export default function Home() {
  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className={`container ${styles.hero}`}>
        <ShowreelSpot />

        <div className={styles.heroSpread}>
          <span>EEN</span>
          <span>HELE</span>
          <span>GOEDE</span>
        </div>

        {/* telefoon: video staat vast tussen deze regel en de titel */}
        <ShowreelPhone />

        <HeroTitle
          className={styles.heroTitle}
          mediaClassName={styles.heroMedia}
        />
      </section>

      {/* ---------- SHOWREEL (computer: groeit bij het scrollen) ---------- */}
      <ShowreelGrow />

      {/* ---------- OVER DE MEDIAVORMGEVER ---------- */}
      <About title="Wie is die mediavormgever?" />

      {/* ---------- DIENSTEN (zoals itsjay.us) ---------- */}
      <Services />

      {/* ---------- PROFESSIONEEL IN ---------- */}
      <section className={`container ${styles.skills}`}>
        <SkillGrid />
      </section>

      {/* ---------- PORTFOLIO PREVIEW ---------- */}
      <section className={`container ${styles.portfolio}`}>
        <div className={styles.portfolioHeader}>
          <SplitReveal as="h2">PORTFOLIO</SplitReveal>
          <SplitReveal as="span" className={styles.year}>
            &apos;26
          </SplitReveal>
        </div>

        <div className={styles.grid}>
          {PREVIEW_PROJECTS.map((project) => (
            <ProjectCard project={project} key={project.title} />
          ))}
        </div>

        <TransitionLink href="/portfolio" className={styles.viewMore}>
          <SplitReveal as="span">Bekijk meer →</SplitReveal>
        </TransitionLink>
      </section>
    </>
  );
}
