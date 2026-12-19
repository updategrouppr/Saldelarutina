"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconoBrujula, IconoCampana, IconoCasa, IconoChispa, IconoLupa, IconoMarcador, IconoPersona } from "./Iconos";
import { useStore } from "@/lib/store";

const ESCRITORIO = [
  { href: "/explorar", texto: "Explorar" },
  { href: "/cruceros", texto: "Cruceros" },
  { href: "/alertas", texto: "Alertas" },
  { href: "/guardados", texto: "Guardados" },
  { href: "/membresia", texto: "Membresía" },
  { href: "/perfil", texto: "Mi cuenta" },
];

const MOVIL = [
  { href: "/", texto: "Inicio", Icono: IconoCasa },
  { href: "/explorar", texto: "Explorar", Icono: IconoBrujula },
  { href: "/alertas", texto: "Alertas", Icono: IconoCampana },
  { href: "/guardados", texto: "Guardados", Icono: IconoMarcador },
  { href: "/perfil", texto: "Perfil", Icono: IconoPersona },
];

function activo(path: string, href: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

export function Cabecera() {
  const path = usePathname();
  const { perfil } = useStore();
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <div className="aviso-demo" role="note">
        Versión de prueba: las tarifas son ejemplos y todavía no se cobra nada.
      </div>
      <header className="cabecera">
        <div className="contenedor">
          <Link href="/" aria-label="Sal de la Rutina, ir al inicio" style={{ flex: "none" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/oscuro.svg" alt="" width={150} height={53} style={{ width: 150, height: "auto" }} />
          </Link>
          {path !== "/" && (
            <Link href={`/explorar?origen=${perfil.origen}`} className="mini-buscador" aria-label="Buscar vuelos">
              Ida y vuelta <span>·</span> {perfil.origen} <span>⇄ Cualquier lugar</span> <span>· 1 adulto</span>
              <b>Buscar</b>
            </Link>
          )}
          <nav aria-label="Principal">
            {ESCRITORIO.map((l) => (
              <Link key={l.href} href={l.href} aria-current={activo(path, l.href) ? "page" : undefined}>
                {l.texto}
              </Link>
            ))}
          </nav>
          <Link href={`/explorar?origen=${perfil.origen}`} className="btn btn-fantasma btn-redondo" aria-label="Buscar vuelos" style={{ marginLeft: "auto" }} data-solo-movil>
            <IconoLupa />
          </Link>
        </div>
      </header>
      <nav className="barra-movil" aria-label="Navegación móvil">
        {MOVIL.map(({ href, texto, Icono }) => (
          <Link key={href} href={href} aria-current={activo(path, href) ? "page" : undefined}>
            <Icono />
            {texto}
          </Link>
        ))}
      </nav>
      <Asistente />
    </>
  );
}

/** Pastilla flotante del asistente. El chatbot llega en V2; por ahora orienta. */
function Asistente() {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useEffect(() => setAbierto(false), [path]);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", fuera); document.removeEventListener("keydown", esc); };
  }, [abierto]);

  if (path.startsWith("/admin")) return null;

  return (
    <div className="asistente" ref={ref}>
      {abierto && (
        <div className="asistente-panel" role="dialog" aria-label="Asistente de vuelos">
          <p style={{ fontWeight: 900, fontSize: "1.125rem" }}>Pregúntame por vuelos</p>
          <p className="ayuda">
            Muy pronto podrás escribir cosas como «Quiero ir a Madrid en mayo por menos de $500» y te ayudo a buscar y a crear la alerta.
          </p>
          <Link className="btn btn-chico" href="/alertas">Mientras tanto, crea una alerta</Link>
        </div>
      )}
      <button type="button" className="asistente-pastilla" aria-expanded={abierto} aria-label="Pregúntame por vuelos" onClick={() => setAbierto((v) => !v)}>
        <span className="punto"><IconoChispa /></span>
        <span className="texto">Pregúntame por vuelos</span>
      </button>
    </div>
  );
}

export function Pie() {
  return (
    <footer className="pie">
      <div className="contenedor" style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 360 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/oscuro.svg" alt="Sal de la Rutina" width={160} height={57} style={{ width: 160, height: "auto" }} />
          <p style={{ fontSize: ".875rem", color: "var(--gris-claro)" }}>
            Encontramos ofertas desde tu aeropuerto y te avisamos cuando aparece un viaje que encaja contigo. El boleto se
            compra y se paga en la web de la aerolínea o agencia.
          </p>
        </div>
        <nav aria-label="Enlaces del pie" style={{ display: "grid", gap: 8, fontSize: ".875rem", alignContent: "start" }}>
          <a href="/membresia#preguntas">Preguntas frecuentes</a>
          <span>Términos y condiciones [PENDIENTE]</span>
          <span>Privacidad y cookies [PENDIENTE]</span>
          <span>Cancelación y reembolsos [PENDIENTE]</span>
          <span>Divulgación de afiliados [PENDIENTE]</span>
          <a href="/admin">Panel interno</a>
        </nav>
      </div>
    </footer>
  );
}
