"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePageTransition } from "./PageTransition";

export default function TransitionLink({ href, className, children }) {
  const navigate = usePageTransition();
  const router = useRouter();

  // pagina alvast laden zodra je erboven hangt / erop tikt → snellere overgang
  const prefetch = () => {
    try {
      router.prefetch(href);
    } catch {}
  };

  // Pagina's achter de links alvast ophalen zodra de telefoon even niks te doen
  // heeft, zodat ze klaarstaan voordat je tikt
  useEffect(() => {
    const id = setTimeout(prefetch, 1500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [href]);

  return (
    <a
      href={href}
      className={className}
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
