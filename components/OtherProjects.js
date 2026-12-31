"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PROJECTS } from "@/lib/projects";
import { lockSideways } from "@/lib/touchLock";
import ProjectCard from "./ProjectCard";
import SplitReveal from "./SplitReveal";
import styles from "./OtherProjects.module.css";

/**
 * "ANDERE PROJECTEN" onderaan elke projectpagina. De projectkaarten schuiven
 * vanzelf voorbij, op dezelfde manier als de lopende tekst op de kaarten:
 * twee gelijke helften naast elkaar = naadloze loop.
 *
 * Met de muis of je vinger kun je hem ook zelf een slinger geven.
 *
 * current = de pagina waar je nu op zit; dat project wordt overgeslagen.
 * Nieuwe projecten in lib/projects.js komen er vanzelf bij ("meer binnenkort"
 * alleen met inOthers: true).
 * Snelheid en kaartbreedte: bovenin OtherProjects.module.css.
 */
const HOVER_SPEED = 0.2; // zo langzaam gaat hij met de muis erop (1 = gewoon)
const GLIDE = 550; // ms uitrollen na een slinger: hoger = langer doorrollen
const MAX_THROW = 4; // hardste slinger, in px per ms

export default function OtherProjects({ current }) {
  const beltRef = useRef(null);
  const trackRef = useRef(null);
  const others = PROJECTS.filter(
    (p) => (p.slug !== "/FOUT_404" || p.inOthers) && p.slug !== current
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

  // Slinger geven (muis of vinger). De CSS-animatie blijft de baas over de plek:
  // tijdens het slepen en uitrollen zetten we alleen zijn "klok" vooruit of achteruit.
  useEffect(() => {
    const belt = beltRef.current;
    const track = trackRef.current;
    let hover = false;
    let drag = null; // { id, x, startX, moved, samples }
    let v = 0; // snelheid in px per ms, naar links is min
    let rolling = false;
    let blockClick = false;

    const anim = () => track.getAnimations()[0];
    const pxPerMs = (a) => track.scrollWidth / 2 / a.effect.getComputedTiming().duration; // gewone snelheid
    const rest = () => (hover ? HOVER_SPEED : 1);
    const move = (a, px) => {
      const loop = a.effect.getComputedTiming().duration;
      let t = a.currentTime - px / pxPerMs(a);
      if (t < loop) t += loop * 10; // nooit voorbij het begin: rondjes erbij is onzichtbaar
      a.currentTime = t;
    };

    // uitrollen: de snelheid zakt vanzelf terug naar het gewone tempo
    const roll = (time, delta) => {
      const a = anim();
      if (!a) return;
      const dt = Math.min(delta, 50);
      const goal = -pxPerMs(a) * rest();
      v = goal + (v - goal) * Math.exp(-dt / GLIDE);
      move(a, v * dt);
      if (Math.abs(v - goal) < 0.004) {
        stop();
        a.playbackRate = rest();
      }
    };
    const start = () => {
      if (!rolling) gsap.ticker.add(roll);
      rolling = true;
    };
    const stop = () => {
      gsap.ticker.remove(roll);
      rolling = false;
    };
    const slow = () => {
      const a = anim();
      if (a && !rolling && !drag?.moved) {
        gsap.to(a, { playbackRate: rest(), duration: 0.6, ease: "power2.out", overwrite: true });
      }
    };

    const onEnter = (e) => {
      if (e.pointerType !== "mouse") return;
      hover = true;
      slow();
    };
    const onLeave = (e) => {
      if (e.pointerType !== "mouse") return;
      hover = false;
      slow();
    };
    const onDown = (e) => {
      if (e.button !== 0 || drag) return;
      blockClick = false;
      drag = { id: e.pointerId, x: e.clientX, startX: e.clientX, moved: false, samples: [] };
    };
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const a = anim();
      if (!a) return;
      if (!drag.moved) {
        if (Math.abs(e.clientX - drag.startX) < 6) return; // gewone klik of tik
        drag.moved = true;
        drag.x = e.clientX;
        belt.setPointerCapture(e.pointerId);
        belt.classList.add(styles.dragging);
        stop();
        gsap.killTweensOf(a);
        a.playbackRate = 0;
      }
      move(a, e.clientX - drag.x);
      drag.x = e.clientX;
      drag.samples.push([e.timeStamp, e.clientX]);
      if (drag.samples.length > 20) drag.samples.shift();
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, samples } = drag;
      drag = null;
      if (!moved) return;
      belt.classList.remove(styles.dragging);
      blockClick = e.type === "pointerup"; // na een sleep niet per ongeluk een project openen
      // snelheid over de laatste 100 ms: even stilhouden = geen slinger
      const recent = samples.filter(([t]) => e.timeStamp - t < 100);
      const [t0, x0] = recent[0] ?? [e.timeStamp, 0];
      const span = e.timeStamp - t0;
      v = recent.length > 1 && span > 0 ? (recent[recent.length - 1][1] - x0) / span : 0;
      v = gsap.utils.clamp(-MAX_THROW, MAX_THROW, v);
      start();
    };
    const onClick = (e) => {
      if (!blockClick) return;
      blockClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const noGhost = (e) => e.preventDefault(); // browser wil anders de foto zelf verslepen

    const events = {
      pointerenter: onEnter,
      pointerleave: onLeave,
      pointerdown: onDown,
      pointermove: onMove,
      pointerup: onUp,
      pointercancel: onUp,
      dragstart: noGhost,
    };
    for (const [name, fn] of Object.entries(events)) belt.addEventListener(name, fn);
    belt.addEventListener("click", onClick, true);
    const unlock = lockSideways(belt); // telefoon: pagina staat stil tijdens het slingeren
    return () => {
      unlock();
      stop();
      gsap.killTweensOf(anim());
      for (const [name, fn] of Object.entries(events)) belt.removeEventListener(name, fn);
      belt.removeEventListener("click", onClick, true);
    };
  }, []);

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

      <div ref={beltRef} className={styles.belt} data-samen>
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
