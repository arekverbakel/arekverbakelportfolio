import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import OtherProjects from "@/components/OtherProjects";
import ServiceTags from "@/components/ServiceTags";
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
        <ProjectIntro />
        <div className={styles.dark} data-intro="block">
          <h1 className={styles.title} data-intro="title">
            €200
          </h1>

          <div className={styles.panel} data-intro="panel">
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Jaar
                </p>
                <p className={styles.metaYear} data-intro="value">
                  2025
                </p>
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Diensten
                </p>
                <ServiceTags items={["Illustratie", "Printdesign", "Eigen valuta", "Patronen", "Detailwerk"]} />
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Samenvatting
                </p>
                <p className={styles.metaSummary} data-intro="value">
                  Een zelf ontworpen bankbiljet van 200 euro, gemaakt met een
                  eigen Photoshopfilter en geïnspireerd door de complexe
                  opbouw van echte biljetten. Vol persoonlijke details, van
                  mijn toenmalige Nissan Micra tot verwijzingen naar Uden. Dit
                  ontwerp laat zien hoe details en betekenis samenkomen in één
                  beeld.
                </p>
              </div>
            </div>

            {/* Eerste foto: het biljet op tafel */}
            <div className={`${styles.imageBlock} ${styles.hero}`}>
              <Img priority src="/images/project-200.png" alt="€200 — bankbiljet ontwerp" />
            </div>

            {/* Tekst 1 */}
            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Ik wilde mezelf uitdagen met complex en gedetailleerd werk.
                Moderne bankbiljetten worden steeds ingewikkelder ontworpen,
                en dat maakte het interessant om er zelf een te maken,
                volledig gepersonaliseerd. Ik koos bewust niet voor een biljet
                van 100, 50 of 20 euro, maar voor het gele biljet van 200
                euro, als symbool voor een nieuwe stap na mijn opleiding. Geel
                staat voor vreugde, creativiteit en energie, precies wat ik in
                dit werk wilde uitstralen.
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
                je pas ziet als je beter kijkt. Speciaal voor dit biljet
                bouwde ik mijn eigen filter in Photoshop. Mijn doel was om een
                complex ontwerp van begin tot eind zelfstandig te maken,
                details kloppend en met symboliek. Dit project laat mijn werk
                in Photoshop en Illustrator en mijn oog voor precisie van hun
                beste kant zien.
              </SplitReveal>
            </div>

            {/* UV-foto met zaklamp-effect */}
            <UvReveal src="/images/200-uv.png" alt="€200 bankbiljet onder UV-licht" />
          </div>
        </div>
      </article>

      <OtherProjects current="/200-euro" />

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </>
  );
}
