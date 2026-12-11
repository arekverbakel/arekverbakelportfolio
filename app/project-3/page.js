import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import styles from "./Biljet.module.css";
import UvReveal from "./UvReveal";
import Img from "@/components/Img";

export const metadata = {
  title: "€200 — Arek Verbakel",
};

export default function BiljetProject() {
  return (
    <>
      <article className={`container ${styles.wrap}`}>
        <div className={styles.dark}>
          <SplitReveal as="h1" className={styles.title}>
            €200
          </SplitReveal>

          <div className={styles.panel}>
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Jaar
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaYear}>
                  2025
                </SplitReveal>
              </div>

              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Diensten
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaValue}>
                  Kunst, bankbiljet
                </SplitReveal>
              </div>

              <div className={styles.metaCol}>
                <SplitReveal as="p" className={styles.metaLabel}>
                  Samenvatting
                </SplitReveal>
                <SplitReveal as="p" className={styles.metaSummary}>
                  Een zelf ontworpen bankbiljet van 200 euro, geïnspireerd door
                  de complexe opbouw van bankbiljetten. Vol persoonlijke
                  details, van mijn toenmalige Nissan Micra tot verwijzingen
                  naar Uden, laat dit ontwerp zien hoe technische precisie en
                  betekenis samenkomen in één beeld.
                </SplitReveal>
              </div>
            </div>

            {/* Eerste foto: het biljet op tafel */}
            <div className={`${styles.imageBlock} ${styles.hero}`}>
              <Img src="/images/project-200.png" alt="€200 — bankbiljet ontwerp" />
            </div>

            {/* Tekst 1 */}
            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Met dit project wilde ik mezelf opnieuw uitdagen met complex en
                gedetailleerd werk. Moderne bankbiljetten worden steeds
                ingewikkelder ontworpen, en dat maakte het interessant om er
                zelf een te maken, volledig gepersonaliseerd. Ik koos bewust
                niet voor een biljet van 100, 50 of 20 euro, maar voor het gele
                biljet van 200: als symbool voor een nieuwe stap na het
                afronden van mijn opleiding. Geel staat voor vreugde,
                creativiteit en energie, precies wat ik in dit werk wilde
                uitstralen.
              </SplitReveal>
            </div>

            {/* Voorkant (VK) */}
            <div className={`${styles.imageBlock} ${styles.bill}`}>
              <Img src="/images/200-voorkant.png" alt="€200 bankbiljet — voorkant" />
            </div>

            {/* Achterkant (AK) */}
            <div className={`${styles.imageBlock} ${styles.bill}`}>
              <Img src="/images/200-achterkant.png" alt="€200 bankbiljet — achterkant" />
            </div>

            {/* Tekst 2 */}
            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Details
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                In het ontwerp zitten talloze persoonlijke details: mijn auto,
                een kaart van Uden, mijn handtekening en kleine elementen die
                je pas ziet als je beter kijkt. Mijn doel was om een complex
                ontwerp van begin tot eind zelfstandig te maken, niet alleen
                technisch kloppend, maar ook met symboliek en emotie. Dit
                project laat mijn werk in Photoshop en Illustrator en mijn oog
                voor precisie van hun beste kant zien.
              </SplitReveal>
            </div>

            {/* UV-foto met zaklamp-effect */}
            <UvReveal src="/images/200-uv.png" alt="€200 bankbiljet onder UV-licht" />
          </div>
        </div>
      </article>

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </>
  );
}
