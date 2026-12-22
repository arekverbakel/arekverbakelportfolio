"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Footer.module.css";

// Hoe ver de naam meeschuift, als deel van de hoogte van de footer (hoger = meer)
const DISTANCE = 0.4;

/**
 * "Arek Verbakel" groot achter de glasblokken in de footer.
 * Schuift mee bij het scrollen (parallax), net als de foto's bij de diensten.
 * Helemaal onderaan de pagina staat de naam precies op zijn vaste plek.
 */
export default function FooterWordmark() {
  const wrapRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const box = wrapRef.current.parentElement;
    const setY = gsap.quickSetter(innerRef.current, "y", "px");

    // Meet elk beeldje waar de footer echt staat. Zo klopt de eindplek altijd,
    // ook als de pagina tussendoor iets langer of korter wordt.
    const update = () => {
      const r = box.getBoundingClientRect();
      const progress = gsap.utils.clamp(0, 1, (window.innerHeight - r.top) / r.height);
      setY((progress - 1) * r.height * DISTANCE);
    };

    // Alleen rekenen als de footer in beeld is
    const io = new IntersectionObserver(
      ([e]) => {
        gsap.ticker.remove(update);
        if (e.isIntersecting) gsap.ticker.add(update);
      },
      { rootMargin: "100px 0px" }
    );
    update();
    io.observe(box);
    return () => {
      io.disconnect();
      gsap.ticker.remove(update);
    };
  }, []);

  return (
    <span ref={wrapRef} className={styles.wordmark} aria-hidden="true">
      <span ref={innerRef} className={styles.wordmarkInner}>
        <span className={styles.wordmarkLine}>Arek</span><span className={styles.wordmarkLine}>Verbakel</span>
      </span>
    </span>
  );
}
