"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./UvReveal.module.css";
import Img from "@/components/Img";
import { lockTouch } from "@/lib/touchLock";

/**
 * UV-zaklamp: de foto is standaard donker. Waar je met je muis (of vinger)
 * overheen gaat, schijnt een zachte lichtcirkel die de felle UV-foto laat zien.
 */
export default function UvReveal({ src, alt, radius = 220 }) {
  const wrapRef = useRef(null);
  const hintRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    // Startwaarden: lamp uit, in het midden
    gsap.set(el, { "--x": "50%", "--y": "50%", "--r": "0px" });

    // Vloeiend meebewegen met de cursor
    const xTo = gsap.quickTo(el, "--x", { duration: 0.35, ease: "power3.out", unit: "px" });
    const yTo = gsap.quickTo(el, "--y", { duration: 0.35, ease: "power3.out", unit: "px" });

    // Op telefoon is de lamp een klein beetje kleiner
    const getRadius = () =>
      window.matchMedia("(max-width: 640px)").matches ? radius * 0.85 : radius;

    const move = (e) => {
      const rect = el.getBoundingClientRect();
      xTo(e.clientX - rect.left);
      yTo(e.clientY - rect.top);
    };

    const enter = (e) => {
      const rect = el.getBoundingClientRect();
      // Lamp direct op de juiste plek laten beginnen
      gsap.set(el, { "--x": `${e.clientX - rect.left}px`, "--y": `${e.clientY - rect.top}px` });
      gsap.to(el, { "--r": `${getRadius()}px`, duration: 0.6, ease: "power3.out" });
      // Hint weg zolang de lamp aan is
      if (hintRef.current) gsap.to(hintRef.current, { autoAlpha: 0, duration: 0.4, overwrite: true });
    };

    const leave = () => {
      gsap.to(el, { "--r": "0px", duration: 0.6, ease: "power3.inOut" });
      // Hint komt terug, zodat je weet dat je hem opnieuw kunt gebruiken
      if (hintRef.current) gsap.to(hintRef.current, { autoAlpha: 1, duration: 0.5, delay: 0.3, overwrite: true });
    };

    const unlock = lockTouch(el); // telefoon: pagina staat stil terwijl je schijnt
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);

    return () => {
      unlock();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
    };
  }, [radius]);

  return (
    <div ref={wrapRef} className={styles.wrap}>
      {/* Donkere basis: altijd zichtbaar */}
      <Img src={src} alt={alt} className={styles.dark} draggable="false" />
      {/* Felle UV-laag: alleen zichtbaar binnen de lichtcirkel */}
      <Img src={src} alt="" aria-hidden="true" className={styles.lit} draggable="false" />
      <span ref={hintRef} className={styles.hint}>
        Beweeg eroverheen met de UV-lamp
      </span>
    </div>
  );
}
