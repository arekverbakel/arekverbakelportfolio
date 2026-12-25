"use client";

import { useRef } from "react";
import useHeaderTone from "@/lib/headerTone";
import { ContactButton } from "./ContactMenu";
import styles from "./Header.module.css";

// Header bevat in het echte ontwerp GEEN logo/navigatie: die staat in de
// footer (de glas-blokken). Hier alleen: locatie, beschikbaarheid, CTA.
//
// Staat altijd vast bovenaan (Areks keuze): schuift niet weg bij het scrollen.
// Geen achtergrond: tekst en knop wisselen van kleur (zie lib/headerTone.js).
export default function Header() {
  const inner = useRef(null);
  useHeaderTone(inner);

  return (
    <header className={styles.header}>
      <div ref={inner} className={`container ${styles.inner}`}>
        <div className={styles.textBlock}>
          <p className={styles.label}>Gevestigd in NL</p>
          <p className={styles.value}>Werkt wereldwijd</p>
        </div>
        <div className={`${styles.textBlock} ${styles.availability}`}>
          <p className={styles.label}>Beschikbaar als freelancer</p>
          <p className={styles.value}>vanaf december 2026</p>
        </div>
        <ContactButton className={styles.cta}>Contact opnemen</ContactButton>
      </div>
    </header>
  );
}
