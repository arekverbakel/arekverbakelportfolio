import SplitReveal from "@/components/SplitReveal";
import TransitionLink from "@/components/TransitionLink";
import ProjectIntro from "@/components/ProjectIntro";
import OtherProjects from "@/components/OtherProjects";
import ServiceTags from "@/components/ServiceTags";
import DayNight, { DayNightImg, DayNightButton } from "@/components/DayNight";
import DtpViewer from "@/components/DtpViewer";
import styles from "./BanditBars.module.css";

export const metadata = {
  title: "Banditbars — Arek Verbakel",
};

// BEGINNETJE — teksten zijn een eerste opzet, pas ze gerust aan.
export default function BanditBarsProject() {
  return (
    <DayNight>
      <article className={`container ${styles.wrap}`}>
        <ProjectIntro />
        <div className={styles.dark} data-intro="block">
          <h1 className={styles.title} data-intro="title">
            BANDITBARS
          </h1>

          <div className={styles.panel} data-intro="panel">
            <div className={styles.meta}>
              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Jaar
                </p>
                <p className={styles.metaYear} data-intro="value">
                  2026
                </p>
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Diensten
                </p>
                <ServiceTags items={["Verpakking", "Branding", "DTP", "Mock-up", "Social content"]} />
              </div>

              <div className={styles.metaCol}>
                <p className={styles.metaLabel} data-intro="label">
                  Samenvatting
                </p>
                <p className={styles.metaSummary} data-intro="value">
                  Banditbars is een unieke proteïnereep van beef jerky met
                  een rustige maar stoere uitstraling. Voor dit merk maakte ik
                  de naam, het logo, de drukklare verpakkingen en de content
                  voor social media. Banditbars is nergens bang voor en heeft
                  niks te verbergen, ook niet als het om de ingrediënten en
                  voedingswaarden gaat.
                </p>
              </div>
            </div>

            {/* Eerste foto: de reep */}
            <div className={`${styles.imageBlock} ${styles.hero}`}>
              <DayNightImg
                priority
                src="/images/bandit-bars-reep-voorkant.png"
                nightSrc="/images/bandit-bars-reep-voorkant-nacht.png"
                alt="Banditbars — voorkant van de verpakking op een bordeauxrode achtergrond"
                nightAlt="Banditbars Hot Pepper — voorkant van de paarse verpakking op een lila achtergrond"
              />
            </div>

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Concept
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                Achter het merk zit het verhaal van een oude bandiet die
                opgroeide in Amerika en nu iets goeds met zijn leven wil doen.
                In de supermarkt zag hij genoeg proteïnerepen en genoeg beef
                jerky, maar nooit samen in één reep. Dus maakte hij die zelf.
                Het enige wat hij nu nog steelt, is je honger: &ldquo;We steal
                your hunger, not your health.&rdquo;
              </SplitReveal>
            </div>

            {/* Twee foto's naast elkaar, allebei even groot */}
            <div className={styles.duo}>
              <div className={`${styles.imageBlock} ${styles.duoItem}`}>
                <DayNightImg
                  src="/images/bandit-bars-insta-post.png"
                  nightSrc="/images/bandit-bars-insta-post-nacht-v5.png"
                  alt="Banditbars — Instagram-post met de voedingswaarden"
                  nightAlt="Banditbars Hot Pepper — Instagram-post met de voedingswaarden in nachtkleuren"
                  sizes="(max-width: 640px) 50vw, 45vw"
                />
              </div>
              <div className={`${styles.imageBlock} ${styles.duoItem}`}>
                <DayNightImg
                  src="/images/bandit-bars-man-met-reep.png"
                  nightSrc="/images/bandit-bars-man-met-reep-nacht.png"
                  alt="Banditbars — man houdt een aangebeten reep vast"
                  nightAlt="Banditbars Hot Pepper — man houdt een aangebeten reep vast"
                  sizes="(max-width: 640px) 50vw, 45vw"
                />
              </div>
            </div>

            <div className={styles.textRow}>
              <SplitReveal as="p" className={styles.textLabel}>
                Details
              </SplitReveal>
              <SplitReveal as="p" className={styles.text}>
                De dollar in het logo verwijst naar zijn verleden als boef,
                het landschap op de verpakking naar de plek waar hij
                opgroeide. Original is de woestijn uit zijn jeugd, warm en bij
                zonsondergang. Hot Pepper staat voor de nacht. Dan sloeg de
                bandiet het vaakst zijn slag, tot hij zijn vingers brandde aan
                zijn slechte daden. Dat vuur proef je terug in elke hap Hot
                Pepper. De voedingswaarden staan groot op de verpakking, omdat
                Banditbars daar trots op is. Zo zie je direct wat je krijgt:
                veel eiwit en weinig suiker. Klik op de printer om het
                drukbestand te bekijken.
              </SplitReveal>
            </div>

            {/* Het hele verpakkingsontwerp, plat */}
            <div className={`${styles.imageBlock} ${styles.design}`}>
              <DayNightImg
                src="/images/bandit-bars-ontwerp-original-v3.png"
                nightSrc="/images/bandit-bars-ontwerp-hot-pepper-v3.png"
                alt="Banditbars — volledig verpakkingsontwerp van de smaak Original, met voor- en achterkant"
                nightAlt="Banditbars — volledig verpakkingsontwerp van de smaak Hot Pepper, met voor- en achterkant"
              />
            </div>

            {/* Laatste foto, met het knopje naar het drukbestand (DTP) */}
            <div className={`${styles.imageBlock} ${styles.last}`}>
              <DayNightImg
                src="/images/bandit-bars-verpakkingsmachine.png"
                nightSrc="/images/bandit-bars-verpakkingsmachine-nacht.png"
                alt="Banditbars — bedrukte folie op een verpakkingsmachine, met twee repen ervoor"
                nightAlt="Banditbars Hot Pepper — bedrukte paarse folie op een verpakkingsmachine, met twee repen ervoor"
              />
              <DtpViewer
                src="/images/bandit-bars-dtp-v3.png"
                alt="Banditbars — drukbestand van Hot Pepper en Original met snijtekens, vouwlijnen, afloop en kleurbalk"
              />
            </div>

            {/* Wisselt alle foto's tussen Original (dag) en Hot Pepper (nacht) */}
            <DayNightButton toNight="Probeer de nachtversie" toDay="Terug naar de dagversie" />
          </div>
        </div>
      </article>

      <OtherProjects current="/bandit-bars" />

      <TransitionLink href="/portfolio" className={styles.back}>
        <SplitReveal as="span">Terug naar portfolio →</SplitReveal>
      </TransitionLink>
    </DayNight>
  );
}
