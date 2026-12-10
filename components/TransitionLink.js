"use client";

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
