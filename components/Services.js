"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitReveal from "./SplitReveal";
import Img from "./Img";
import LoopVideo from "./LoopVideo";
import tagStyles from "./ServiceTags.module.css";
import styles from "./Services.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * "Diensten" op de homepagina — nagebouwd van het Services-blok op itsjay.us:
 * zwart blok met een korte intro, daaronder een donkergrijs vak met
 * genummerde diensten (nummer · titel · uitleg + blokjes · foto).
 * De foto schuift iets mee bij scrollen (parallax), net als bij Jay.
 *
 * Teksten/foto's aanpassen? Gewoon hieronder in INTRO en SERVICES.
 * Een dienst met `video` krijgt een breed vak (16:9) in plaats van een foto.
 */
const INTRO =
  "Van eerste schets tot drukklaar bestand: ik ontwerp merken, verpakkingen en websites die opvallen, met oog voor detail en altijd een beetje beweging.";

const SERVICES = [
  {
    title: "Branding & huisstijl",
    text: "Een logo en huisstijl die laten zien waar een merk voor staat, en overal hetzelfde unieke verhaal vertellen.",
    tags: ["LOGO", "HUISSTIJL", "BRAND IDENTITY", "SOCIAL CONTENT"],
    video: {
      src: "/videos/smart-animatie.mp4",
      small: "/videos/smart-animatie-mobiel.mp4",
      still: "/images/smart-animatie-stilstaand.png",
      label: "Animatie van het logo en de huisstijl van SMART, van eerste lijnen tot posters, telefoons en visitekaartjes",
    },
  },
  {
    title: "Verpakking & print",
    text: "Van verpakking tot poster en visitekaartje: ontwerpen die in het schap en op straat opvallen, kunnen drukklaar worden aangeleverd.",
    tags: ["VERPAKKING", "MOCK-UP", "DTP", "POSTERS", "VISITEKAARTJES"],
    video: {
      src: "/videos/bandit-bars-animatie.mp4",
      small: "/videos/bandit-bars-animatie-mobiel.mp4",
      still: "/images/bandit-bars-animatie-stilstaand.png",
      label: "Animatie van de Banditbars-verpakking, van drukwerk en drukpers tot de ingepakte reep",
    },
  },
  {
    title: "Illustratie & animatie",
    text: "Tekeningen en animaties die een ontwerp tot leven brengen, van 2D tot 3D.",
    tags: ["ILLUSTRATIE", "ANIMATIE", "MOTION", "3D"],
    video: {
      src: "/videos/f1-animatie-v3.mp4",
      small: "/videos/f1-animatie-mobiel-v3.mp4",
      still: "/images/f1-animatie-stilstaand.png",
      label: "Animatie van een Formule 1-auto die van schets naar 3D, pixelart en een realistische stijl verandert",
    },
  },
  {
    title: "Webdesign",
    text: "Websites die niet alleen goed werken, maar ook echt aanvoelen. Van eerste schets tot live site.",
    tags: ["WEBDESIGN", "UI", "UX", "MOTION"],
    video: {
      src: "/videos/webdesign-animatie-v10.mp4",
      small: "/videos/webdesign-animatie-v10-mobiel.mp4",
      still: "/images/webdesign-animatie-v10-stilstaand.png",
      label: "Animatie van een laptop met code die verandert in de portfoliowebsite van Arek Verbakel",
    },
  },
];

function Parallax({ src, alt }) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    // Telefoon: de browser doet dit zelf met CSS (Services.module.css)
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    // Foto is 120% hoog en schuift 20% omhoog terwijl je langs scrolt
    const tween = gsap.fromTo(
      imgRef.current,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.media}>
      <div ref={imgRef} className={styles.mediaInner}>
        <Img src={src} alt={alt} raw sizes="(max-width: 900px) 100vw, 25vw" />
      </div>
    </div>
  );
}

export default function Services() {
  return (
    <section className={styles.block} data-rustig>
      <div className={styles.inner}>
        <div className={styles.intro}>
          <SplitReveal as="h2" className={styles.label}>
            Diensten
          </SplitReveal>
          <SplitReveal as="p" className={styles.statement}>
            {INTRO}
          </SplitReveal>
        </div>

        <div className={styles.panel}>
          <ul className={styles.list}>
            {SERVICES.map((s, i) => (
              <li key={s.title} className={s.video ? `${styles.row} ${styles.wide}` : styles.row}>
                <SplitReveal as="p" className={styles.number}>
                  {String(i + 1).padStart(2, "0")}
                </SplitReveal>
                <SplitReveal as="h3" className={styles.title}>
                  {s.title}
                </SplitReveal>
                <div className={styles.body}>
                  <SplitReveal as="p" className={styles.text}>
                    {s.text}
                  </SplitReveal>
                  <ul className={`${tagStyles.tags} ${styles.tags}`}>
                    {s.tags.map((t) => (
                      <li key={t} className={`${tagStyles.tag} ${styles.tag}`}>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                {s.video ? (
                  <div className={`${styles.media} ${styles.film}`}>
                    <LoopVideo {...s.video} className={styles.video} />
                  </div>
                ) : (
                  <Parallax src={s.image} alt={s.title} />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
