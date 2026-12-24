"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PROJECTS } from "@/lib/projects";
import ProjectCard from "./ProjectCard";
import SplitReveal from "./SplitReveal";
import styles from "./OtherProjects.module.css";

/**
 * "ANDERE PROJECTEN" onderaan elke projectpagina. De projectkaarten schuiven
 * vanzelf voorbij, op dezelfde manier als de lopende tekst op de kaarten:
 * twee gelijke helften naast elkaar = naadloze loop.
 *
 * current = de pagina waar je nu op zit; dat project wordt overgeslagen.
 * Nieuwe projecten in lib/projects.js komen er vanzelf bij ("meer binnenkort"
 * alleen met inOthers: true).
 * Snelheid en kaartbreedte: bovenin OtherProjects.module.css.
 */
const HOVER_SPEED = 0.2; // zo langzaam gaat hij met de muis erop (1 = gewoon)

export default function OtherProjects({ current }) {
  const beltRef = useRef(null);
  const trackRef = useRef(null);
  const others = PROJECTS.filter(
    (p) => (p.slug.startsWith("/project-") || p.inOthers) && p.slug !== current
  );

  // Beweegt alleen als hij in beeld is
  useEffect(() => {
    const track = trackRef.current;
    const io = new IntersectionObserver(([e]) => track.classList.toggle(styles.running, e.isIntersecting), {
      rootMargin: "100px 0px",
    });
    io.observe(beltRef.current);
    return () => io.disconnect();
  }, []);

  // Computer: rustig afremmen met de muis erop, zodat je makkelijk kunt klikken
  const speed = (value) => (e) => {
    if (e.pointerType !== "mouse") return;
    const belt = trackRef.current.getAnimations()[0];
    if (belt) gsap.to(belt, { playbackRate: value, duration: 0.6, ease: "power2.out", overwrite: true });
  };

  // Elke helft heeft de kaarten twee keer, zodat ook een breed scherm gevuld is.
  // De tweede set is op kleinere schermen niet nodig en staat daar uit.
  const cards = (key, copy, extra) =>
    others.map((project) => (
      <div
        className={`${styles.item} ${extra ? styles.extra : ""}`}
        key={`${key}-${project.slug}`}
        aria-hidden={copy || undefined}
        data-loop={copy ? "" : undefined}
      >
        <ProjectCard project={project} tabIndex={copy ? -1 : undefined} sizes="(max-width: 640px) 86vw, 500px" />
      </div>
    ));

  return (
    <section className={styles.section}>
      <div className="container">
        <SplitReveal as="h2" className={styles.title}>
          ANDERE PROJECTEN
        </SplitReveal>
      </div>

      <div
        ref={beltRef}
        className={styles.belt}
        onPointerEnter={speed(HOVER_SPEED)}
        onPointerLeave={speed(1)}
      >
        <div ref={trackRef} className={styles.track}>
          {cards("a", false, false)}
          {cards("b", true, true)}
          {cards("c", true, false)}
          {cards("d", true, true)}
        </div>
      </div>
    </section>
  );
}
