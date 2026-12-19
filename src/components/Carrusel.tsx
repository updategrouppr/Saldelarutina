"use client";

import { useRef } from "react";
import { IconoDer, IconoIzq } from "./Iconos";

export function Carrusel({ children, etiqueta }: { children: React.ReactNode; etiqueta: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mover = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="carrusel" ref={ref} role="region" aria-label={etiqueta} tabIndex={0}>
        {children}
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-sec btn-redondo" onClick={() => mover(-1)} aria-label="Anteriores"><IconoIzq /></button>
        <button type="button" className="btn btn-sec btn-redondo" onClick={() => mover(1)} aria-label="Siguientes"><IconoDer /></button>
      </div>
    </div>
  );
}
