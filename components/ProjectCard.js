import TransitionLink from "./TransitionLink";
import Marquee from "./Marquee";
import styles from "./ProjectCard.module.css";
import Img from "./Img";
import CrashScreen from "./CrashScreen";
import { CARD_SIZES } from "@/lib/imageUrl";

export default function ProjectCard({ project, sizes = CARD_SIZES, tabIndex, priority }) {
  return (
    <TransitionLink href={project.slug} className={styles.card} tabIndex={tabIndex}>
      <div className={`${styles.cardImage} ${project.pixels ? styles.pixels : ""}`}>
        <Img
          src={project.image}
          alt={project.title}
          sizes={sizes}
          raw={project.pixels}
          priority={priority}
          style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
        />
        {project.glitch && <CrashScreen src={project.image} className={styles.crash} />}
      </div>
      <div className={styles.cardTitleRow}>
        <span>{project.title}</span>
        <span>{project.label}</span>
      </div>
      <Marquee text={project.tag} className={styles.cardTag} />
    </TransitionLink>
  );
}
