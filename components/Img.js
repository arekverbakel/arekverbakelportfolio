"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_SIZES, imageUrls } from "@/lib/imageUrl";
import { watchImage } from "@/lib/imageLoader";

/**
 * Gewone <img>, maar slimmer: Vercel maakt automatisch een kleinere, lichte
 * versie (WebP) van de foto. Een telefoon krijgt een kleine versie,
 * een groot scherm een grote. Het origineel in /public/images blijft gewoon staan.
 *
 * Gebruik precies zoals <img>:  <Img src="/images/foto.png" alt="..." />
 * Pixelplaatje? Zet er raw bij: dan geen verkleinde versie, kleuren en randen blijven exact.
 * Optioneel: sizes="50vw" als de foto maar de helft van het scherm breed is.
 * Bovenste foto van de pagina? Zet er priority bij, dan laadt hij als eerste.
 * De rest laadt als je in de buurt komt (lib/imageLoader.js).
 */
const SIZES = JSON.parse(process.env.IMAGE_SIZES || "{}"); // breedte en hoogte, zie next.config.mjs

export default function Img({ src, alt = "", sizes = DEFAULT_SIZES, raw, priority, style, ...rest }) {
  const ref = useRef(null);
  useEffect(() => (priority ? undefined : watchImage(ref.current)), [priority, src]);

  // Ruimte vrijhouden voordat de foto er is, anders verspringt de pagina
  const size = SIZES[src];
  const props = {
    ref,
    alt,
    decoding: "async",
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : undefined,
    ...rest,
    style: size ? { aspectRatio: `auto ${size[0]} / ${size[1]}`, ...style } : style,
  };

  // Alleen eigen foto's uit /public kunnen worden verkleind
  if (raw || typeof src !== "string" || !src.startsWith("/") || /\.(svg|gif)$/i.test(src)) {
    return <img {...props} src={src} />;
  }

  // sizes en srcSet vóór src, anders haalt Safari soms ook de grootste versie op
  const urls = imageUrls(src);
  return <img {...props} sizes={sizes} srcSet={urls.srcSet} src={urls.src} />;
}
