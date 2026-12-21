import SplitReveal from "./SplitReveal";
import styles from "./SkillGrid.module.css";

/**
 * "Professioneel in": blokken met de logo's van programma's die ik goed beheers.
 * Bovenaan 3 grote (Adobe), daaronder 6 kleine.
 * Hover: het blok loopt van onder naar boven zwart vol en het logo wordt wit.
 *
 * Logo's staan in /public/images/iconen. Ze worden als "masker" gebruikt,
 * zodat de kleur met CSS kan wisselen (zwart ↔ wit).
 * w = breedte van het logo t.o.v. het blokje, ratio = breedte / hoogte.
 */
const BIG = [
  { name: "Photoshop", src: "photoshop.svg", ratio: 1 },
  { name: "Illustrator", src: "illustrator.svg", ratio: 1 },
  { name: "InDesign", src: "indesign.svg", ratio: 1 },
];

const SMALL = [
  { name: "Figma", src: "figma.png", ratio: 280 / 400 },
  { name: "Premiere Pro", src: "premiere-pro.svg", ratio: 1 },
  { name: "GSAP", src: "gsap.png", ratio: 801 / 300 },
  { name: "Claude", src: "claude.png", ratio: 396 / 400 },
  { name: "GitHub", src: "github.png", ratio: 409 / 400 },
  { name: "Vercel", src: "vercel.svg", ratio: 2048 / 407 },
];

function Cell({ item, big }) {
  // Brede logo's (GSAP, Vercel) iets breder, smalle (Figma) iets smaller,
  // zodat ze ongeveer even "zwaar" ogen.
  const w = (big ? 1 : 1.25) * Math.pow(item.ratio, 0.35);
  return (
    <li className={`${styles.cell} ${big ? styles.big : ""}`}>
      <span
        className={styles.logo}
        style={{
          "--w": w,
          "--ratio": item.ratio,
          "--src": `url(/images/iconen/${item.src})`,
        }}
        role="img"
        aria-label={item.name}
      />
    </li>
  );
}

export default function SkillGrid({ title = "Professioneel in" }) {
  return (
    <div className={styles.wrap}>
      <SplitReveal as="h2" className={styles.title}>
        {title}
      </SplitReveal>
      <ul className={styles.grid}>
        {BIG.map((item) => (
          <Cell key={item.name} item={item} big />
        ))}
        {SMALL.map((item) => (
          <Cell key={item.name} item={item} />
        ))}
      </ul>
    </div>
  );
}
