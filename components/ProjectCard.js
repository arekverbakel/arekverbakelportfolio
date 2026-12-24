import TransitionLink from "./TransitionLink";
import Marquee from "./Marquee";
import styles from "./ProjectCard.module.css";
import Img from "./Img";

export default function ProjectCard({ project, sizes = "(max-width: 640px) 100vw, 50vw", tabIndex }) {
  return (
    <TransitionLink href={project.slug} className={styles.card} tabIndex={tabIndex}>
      <div className={`${styles.cardImage} ${project.glitch ? styles.glitch : ""}`}>
        <Img
          src={project.image}
          alt={project.title}
          sizes={sizes}
          style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
        />
        {/* twee kopieën die af en toe heel even verspringen */}
        {project.glitch && (
          <>
            <Img src={project.image} sizes={sizes} className={styles.glitchA} />
            <Img src={project.image} sizes={sizes} className={styles.glitchB} />
          </>
        )}
      </div>
      <div className={styles.cardTitleRow}>
        <span>{project.title}</span>
        <span>{project.label}</span>
      </div>
      <Marquee text={project.tag} className={styles.cardTag} />
    </TransitionLink>
  );
}
