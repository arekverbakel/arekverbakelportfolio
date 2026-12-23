"use client";

import { useEffect, useRef } from "react";
import SplitReveal from "./SplitReveal";
import styles from "./SkillGrid.module.css";

/**
 * "Professioneel in": blokken met de logo's van programma's die ik goed beheers.
 * Bovenaan 3 grote (Adobe), daaronder 7 kleine. Telefoon: 2 per rij.
 * Hover (precies zoals itsjay.us): één zwart blok schuift met de muis mee
 * naar het vak waar je bent (0,3 s), het logo daar wordt wit. Het blok blijft
 * staan op het laatste vak; bij het laden staat het op het eerste vak.
 * Telefoon: geen zwart blok, alles 2 bij 2.
 *
 * Logo's staan in /public/images/iconen. Ze worden als "masker" gebruikt,
 * zodat de kleur met CSS kan wisselen (zwart ↔ wit).
 * url = pagina over het programma, opent in een nieuw tabblad.
 * w = breedte van het logo t.o.v. het blokje, ratio = breedte / hoogte.
 */
const BIG = [
  { name: "Photoshop", src: "photoshop-v2.svg", ratio: 1, url: "https://www.adobe.com/nl/products/photoshop.html" },
  { name: "Illustrator", src: "illustrator-v2.svg", ratio: 1, url: "https://www.adobe.com/nl/products/illustrator.html" },
  { name: "InDesign", src: "indesign.svg", ratio: 1, url: "https://www.adobe.com/nl/products/indesign.html" },
];

const SMALL = [
  { name: "Premiere Pro", src: "premiere-pro-v2.svg", ratio: 1, url: "https://www.adobe.com/nl/products/premiere.html" },
  { name: "Figma", src: "figma.png", ratio: 280 / 400, url: "https://www.figma.com/design/" },
  { name: "GSAP", src: "gsap.png", ratio: 801 / 300, url: "https://gsap.com/" },
  { name: "Claude", src: "claude.png", ratio: 396 / 400, url: "https://claude.com/product/overview" },
  { name: "ChatGPT", src: "chatgpt.png", ratio: 400 / 405, url: "https://chatgpt.com/nl-NL/overview/" },
  { name: "GitHub", src: "github.png", ratio: 409 / 400, url: "https://github.com/about" },
  { name: "Vercel", src: "vercel.svg", ratio: 2048 / 407, url: "https://vercel.com/about" },
];

function Cell({ item, big }) {
  // Brede logo's (GSAP, Vercel) iets breder, smalle (Figma) iets smaller,
  // zodat ze ongeveer even "zwaar" ogen.
  let w = (big ? 1 : 1.25) * Math.pow(item.ratio, 0.35);
  // Hoge, smalle logo's (Figma) mogen niet hoger worden dan een vierkant logo,
  // anders ogen ze groter dan de rest. Breedte = hoogte van een vierkant × ratio.
  if (item.ratio < 1) w = (big ? 1 : 1.25) * item.ratio;
  return (
    <li className={`${styles.cell} ${big ? styles.big : ""}`} data-cell>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.link}
        aria-label={`Over ${item.name} (opent in een nieuw tabblad)`}
      >
        <span
          className={styles.logo}
          style={{
            "--w": w,
            "--ratio": item.ratio,
            "--src": `url(/images/iconen/${item.src})`,
          }}
        />
      </a>
    </li>
  );
}

export default function SkillGrid({ title = "Professioneel in" }) {
  const boxRef = useRef(null);
  const markRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    const mark = markRef.current;
    if (!box || !mark) return;
    let current = box.querySelector("[data-cell]");

    const moveTo = (cell) => {
      if (!cell) return;
      const c = cell.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      mark.style.transform = `translate(${c.left - b.left}px, ${c.top - b.top}px)`;
      mark.style.width = `${c.width}px`;
      mark.style.height = `${c.height}px`;
      box.querySelectorAll("[data-cell]").forEach((el) => el.classList.remove(styles.active));
      cell.classList.add(styles.active);
      current = cell;
    };

    const onMove = (e) => {
      const cell = e.target.closest?.("[data-cell]");
      if (cell && cell !== current) moveTo(cell);
    };
    // Bij een ander schermformaat: zwart blok weer precies op zijn vak
    const onResize = () => moveTo(current);

    moveTo(current);
    box.addEventListener("mousemove", onMove);
    box.addEventListener("focusin", onMove); // met Tab erdoorheen
    window.addEventListener("resize", onResize);
    return () => {
      box.removeEventListener("mousemove", onMove);
      box.removeEventListener("focusin", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className={styles.wrap}>
      <SplitReveal as="h2" className={styles.title}>
        {title}
      </SplitReveal>
      <div ref={boxRef} className={styles.box}>
        <ul className={styles.grid}>
          {BIG.map((item) => (
            <Cell key={item.name} item={item} big />
          ))}
          {SMALL.map((item) => (
            <Cell key={item.name} item={item} />
          ))}
        </ul>
        <div ref={markRef} className={styles.mark} aria-hidden="true" />
      </div>
    </div>
  );
}
