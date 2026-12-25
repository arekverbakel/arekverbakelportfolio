"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HARD_CUT, usePageTransition } from "./PageTransition";
import { preloadCrashPage } from "@/lib/crashVideo";

export default function TransitionLink({ href, className, tabIndex, children }) {
  const navigate = usePageTransition();
  const router = useRouter();

  // pagina alvast laden zodra je erboven hangt / erop tikt → snellere overgang
  const prefetch = () => {
    try {
      router.prefetch(href);
      if (HARD_CUT.includes(href)) preloadCrashPage();
    } catch {}
  };

  // Telefoon: pagina's achter de links alvast ophalen, zodat ze klaarstaan voordat
  // je tikt. Computer: niet nodig, daar gebeurt het zodra je muis erboven hangt
  // (alles tegelijk ophalen gaf daar kleine haperingen vlak na het laden).
  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const id = setTimeout(prefetch, 1500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href]);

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
        navigate(href, e.clientX);
      }}
    >
      {children}
    </a>
  );
}
