import TransitionLink from "./TransitionLink";
import Marquee from "./Marquee";
import styles from "./ProjectCard.module.css";
import Img from "./Img";

export default function ProjectCard({ project }) {
  return (
    <TransitionLink href={project.slug} className={styles.card}>
      <div className={styles.cardImage}>
        <Img
          src={project.image}
          alt={project.title}
          sizes="(max-width: 640px) 100vw, 50vw"
          style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
        />
      </div>
      <div className={styles.cardTitleRow}>
        <span>{project.title}</span>
        <span>{project.label}</span>
      </div>
      <Marquee text={project.tag} className={styles.cardTag} />
    </TransitionLink>
  );
}
