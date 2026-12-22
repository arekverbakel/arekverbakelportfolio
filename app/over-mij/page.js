import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectCard from "@/components/ProjectCard";
import { PROJECTS } from "@/lib/projects";
import tagStyles from "@/components/ServiceTags.module.css";
import styles from "./OverMij.module.css";
import Img from "@/components/Img";

export const metadata = {
  title: "Over mij — Arek Verbakel",
};

const TIMELINE = [
  {
    title: "Studio Springtime",
    role: "Freelance Grafisch Ontwerper",
    period: "2025 - Heden",
    description:
      "In samenwerking met Studio Springtime werk ik aan uiteenlopende creatieve projecten. Ik focus me hier op het vertalen van toffe ideeën naar strakke visuele ontwerpen die echt blijven hangen.",
  },
  {
    title: "Mediavormgever",
    role: "MBO 4 Diploma",
    period: "2021 - 2025",
    description:
      "Mijn diploma behaald aan het SintLucas, waar ik de basis heb gelegd voor mijn creatieve visie en technische skills in mediavormgeving.",
  },
  {
    title: "Stage Studio Giftig",
    role: "Grafisch Designer",
    period: "2024 - 2025",
    description:
      "Tijdens mijn stage bij Studio Giftig werkte ik mee aan grafische ontwerpen en ondersteunde ik het team bij verschillende creatieve projecten.",
  },
  {
    title: "Stage Vindkracht13",
    role: "Mediavormgever",
    period: "2023 - 2024",
    description:
      "Werkte aan verschillende websites, logo's en huisstijlen, en ondersteunde bij het ontwikkelen van visuele content en videobewerking.",
  },
];

const PREVIEW_PROJECTS = PROJECTS.slice(0, 2);

export default function OverMijPage() {
  return (
    <>
      {/* ---------- OVER MIJ ---------- */}
      <section className={`container ${styles.about}`}>
        <div className={styles.aboutText}>
          <SplitReveal as="h2">Over mij</SplitReveal>
          <SplitReveal as="p">
            Ontwerpen is echt mijn passie. Ik word enthousiast van het
            bedenken en creëren van nieuwe ideeën, zowel digitaal als op
            papier. Ik vind het geweldig om te experimenteren met vormen en
            stijlen. In mijn vrije tijd sport ik ook graag.
          </SplitReveal>
        </div>
        <div className={styles.aboutPhoto}>
          <Img src="/images/profile.png" alt="Arek Verbakel" />
        </div>
      </section>

      {/* ---------- ERVARINGEN (zelfde stijl als het dienstenblok op home) ---------- */}
      <section className={styles.block}>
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
            &apos;26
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
