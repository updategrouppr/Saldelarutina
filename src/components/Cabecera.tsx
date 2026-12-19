"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconoBrujula, IconoCampana, IconoCasa, IconoMarcador, IconoPersona } from "./Iconos";

const ESCRITORIO = [
  { href: "/explorar", texto: "Explorar" },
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
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <div className="aviso-demo" role="note">
        <strong>Versión de prueba.</strong> Las tarifas son ejemplos y no se puede comprar ni cobrar todavía.
      </div>
      <header className="cabecera">
        <div className="contenedor">
          <Link href="/" aria-label="Sal de la Rutina, ir al inicio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/claro.svg" alt="" width={160} height={57} style={{ width: 160, height: "auto" }} />
          </Link>
          <nav aria-label="Principal">
            {ESCRITORIO.map((l) => (
              <Link key={l.href} href={l.href} aria-current={activo(path, l.href) ? "page" : undefined}>
                {l.texto}
              </Link>
            ))}
          </nav>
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
    </>
  );
}

export function Pie() {
  return (
    <footer className="pie">
      <div className="contenedor" style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 360 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/oscuro.svg" alt="Sal de la Rutina" width={160} height={57} style={{ width: 160, height: "auto" }} />
          <p style={{ fontSize: ".875rem" }}>
            Encontramos ofertas desde tu aeropuerto y te avisamos cuando aparece un viaje que encaja contigo. El boleto se
            compra y se paga en la web de la aerolínea o agencia.
          </p>
        </div>
        <nav aria-label="Enlaces del pie" style={{ display: "grid", gap: 8, fontSize: ".875rem" }}>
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
