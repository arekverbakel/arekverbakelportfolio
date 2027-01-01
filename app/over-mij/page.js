import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectCard from "@/components/ProjectCard";
import { PROJECTS } from "@/lib/projects";
import tagStyles from "@/components/ServiceTags.module.css";
import styles from "./OverMij.module.css";
import About from "@/components/About";

export const metadata = {
  title: "Over mij — Arek Verbakel",
};

const TIMELINE = [
  {
    title: "Studio Springtime",
    role: "Freelance Mediavormgever",
    period: "2025 - Heden",
    description:
      "Bij Studio Springtime spring ik bij op creatieve opdrachten. Ik werk mee aan verschillende projecten en vertaal ideeën naar ontwerpen die kloppen.",
  },
  {
    title: "Mediavormgever",
    role: "MBO 4 Diploma",
    period: "2021 - 2025",
    description:
      "Diploma MBO 4 Mediavormgeving behaald aan het SintLucas. Daar legde ik de basis voor mijn creatieve en technische skills.",
  },
  {
    title: "Stage Studio Giftig",
    role: "Grafisch Designer",
    period: "2024 - 2025",
    description:
      "Stage bij Studio Giftig. Social content, onderzoek en conceptvoorstellen. Ik leerde vooral hoe belangrijk het is om één echt sterk idee neer te zetten.",
  },
  {
    title: "Stage Vindkracht13",
    role: "Mediavormgever",
    period: "2023 - 2024",
    description:
      "Bij Vindkracht13 hielp ik mee aan websites, logo's en huisstijlen. Ik keek ook mee bij de DTP en drukkerskant en werkte aan visuele content en video's.",
  },
];

const PREVIEW_PROJECTS = PROJECTS.slice(0, 2);

export default function OverMijPage() {
  return (
    <>
      {/* ---------- OVER MIJ ---------- */}
      <About />

      {/* ---------- ERVARINGEN (zelfde stijl als het dienstenblok op home) ---------- */}
      <section className={styles.block} data-rustig>
        <div className={styles.intro}>
          <SplitReveal as="h2" className={styles.blockTitle}>
            Ervaringen
          </SplitReveal>
        </div>

        <ul className={styles.panel}>
          {TIMELINE.map((item, i) => (
            <li className={styles.row} key={item.title}>
              <SplitReveal as="p" className={styles.number}>
                {String(i + 1).padStart(2, "0")}
              </SplitReveal>
              <SplitReveal as="h3" className={styles.rowTitle}>
                {item.title}
              </SplitReveal>
              <div className={styles.rowBody}>
                <SplitReveal as="p" className={styles.rowText}>
                  {item.description}
                </SplitReveal>
                <ul className={`${tagStyles.tags} ${styles.tags}`}>
                  <li className={`${tagStyles.tag} ${styles.tag}`}>{item.role}</li>
                </ul>
              </div>
              <SplitReveal as="p" className={styles.period}>
                {item.period}
              </SplitReveal>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- PORTFOLIO PREVIEW ---------- */}
      <section className={`container ${styles.portfolio}`}>
        <div className={styles.portfolioHeader}>
          <SplitReveal as="h2">PORTFOLIO</SplitReveal>
          <SplitReveal as="span" className={styles.year}>
            &apos;27
          </SplitReveal>
        </div>

        <div className={styles.grid}>
          {PREVIEW_PROJECTS.map((project) => (
            <ProjectCard project={project} key={project.slug} />
          ))}
        </div>

        <TransitionLink href="/" className={styles.back}>
          <SplitReveal as="span">Terug naar home →</SplitReveal>
        </TransitionLink>
      </section>
    </>
  );
}
