"use client";

import { useRouter } from "next/navigation";
import { HARD_CUT, usePageTransition } from "./PageTransition";
import { preloadCrashPage } from "@/lib/crashVideo";
import { warmPage } from "@/lib/pageHeroes";

export default function TransitionLink({ href, className, tabIndex, children }) {
  const navigate = usePageTransition();
  const router = useRouter();

  // PageTransition.js zet alle pagina's al klaar. Dit is voor als je sneller bent:
  // laden zodra je erboven hangt / erop tikt.
  const prefetch = () => {
    try {
      router.prefetch(href);
      if (HARD_CUT.includes(href)) preloadCrashPage();
      else warmPage(href, "high");
    } catch {}
  };

  return (
    <a
      href={href}
      className={className}
      tabIndex={tabIndex}
      onMouseEnter={prefetch}
      onTouchStart={prefetch}
      onClick={(e) => {
        // Ctrl/Cmd-klik = nieuw tabblad, gewoon laten werken
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}
