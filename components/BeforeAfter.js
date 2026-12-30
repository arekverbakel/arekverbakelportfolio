"use client";

import { useEffect, useRef } from "react";
import { lockSideways } from "@/lib/touchLock";
import Img from "./Img";
import styles from "./BeforeAfter.module.css";

/**
 * Voor/na-foto: sleep de lijn heen en weer (muis, vinger of pijltjestoetsen).
 * Allebei de foto's moeten precies even groot zijn.
 */
export default function BeforeAfter({ before, after, alt }) {
  const ref = useRef(null);
  const dragging = useRef(false);

  // telefoon: pagina staat stil terwijl je de lijn versleept
  useEffect(() => lockSideways(ref.current), []);

  const set = (percent) => {
    const p = Math.min(100, Math.max(0, percent));
    ref.current.style.setProperty("--x", `${p}%`);
    ref.current.setAttribute("aria-valuenow", Math.round(p));
  };

  const follow = (e) => {
    const box = ref.current.getBoundingClientRect();
    set(((e.clientX - box.left) / box.width) * 100);
  };

  const onKeyDown = (e) => {
    const step = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
    if (!step) return;
    e.preventDefault();
    set(Number(ref.current.getAttribute("aria-valuenow")) + step);
  };

  return (
    <div
      ref={ref}
      className={styles.wrap}
      role="slider"
      tabIndex={0}
      aria-label={alt}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={50}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        dragging.current = true;
        ref.current.setPointerCapture(e.pointerId);
        // vinger: pas bewegen bij het slepen, anders verspringt hij als je wilt scrollen
        if (e.pointerType === "mouse") follow(e);
      }}
      onPointerMove={(e) => dragging.current && follow(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <Img src={after} alt="" draggable={false} />
      <div className={styles.before}>
        <Img src={before} alt="" draggable={false} />
      </div>
      <span className={`${styles.tag} ${styles.tagBefore}`}>Voor</span>
      <span className={`${styles.tag} ${styles.tagAfter}`}>Na</span>
      <div className={styles.line}>
        <span className={styles.knob}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
          </svg>
        </span>
      </div>
    </div>
  );
}
