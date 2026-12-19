"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Buscador } from "@/components/Buscador";
import { Carrusel } from "@/components/Carrusel";
import { Destino, Pase } from "@/components/Pase";
import { TarjetaCrucero } from "@/components/Crucero";
import { IconoAvion, IconoBarco, IconoCama } from "@/components/Iconos";
import { PREMIUM } from "@/lib/data";
import { ahorro, dinero } from "@/lib/format";
import { useStore } from "@/lib/store";

const PASOS = [
  { titulo: "Explora", texto: "Elige tu aeropuerto y mira las tarifas que encontramos y revisamos para las próximas semanas." },
  { titulo: "Únete", texto: `Con Premium te avisamos cuando aparece un vuelo dentro de tu presupuesto. ${dinero(PREMIUM.precioCents)} al mes.` },
  { titulo: "Viaja", texto: "Reservas directo con la aerolínea o agencia. Te decimos quién vende el vuelo antes de salir." },
];

export default function Inicio() {
  const { publicadas, perfil, crucerosPublicados } = useStore();
  const desdeOrigen = useMemo(() => publicadas.filter((o) => o.origen === perfil.origen), [publicadas, perfil.origen]);
  const bajaron = desdeOrigen.filter((o) => ahorro(o)).slice(0, 3);
  const tope = desdeOrigen.length ? Math.ceil(desdeOrigen[Math.min(desdeOrigen.length - 1, 5)].precioCents / 10000) * 100 : 0;
  const ventanillas = desdeOrigen.slice(0, 3);

  return (
    <>
      <section className="portada">
        <div className="contenedor portada-dentro">
          <div style={{ display: "grid", gap: 24 }}>
            <div className="modos" role="group" aria-label="Qué buscas">
              <button type="button" className="modo" aria-pressed="true"><span className="icono"><IconoAvion /></span>Vuelos</button>
              <button type="button" className="modo" disabled aria-pressed="false"><span className="icono"><IconoCama /></span>Hoteles <small>Pronto</small></button>
              <Link href="/cruceros" className="modo" style={{ textDecoration: "none" }}><span className="icono"><IconoBarco /></span>Cruceros</Link>
            </div>
            <h1>¿Adónde sale <em>barato</em> volar hoy?</h1>
            <p style={{ color: "var(--gris-claro)", fontSize: "1.125rem", maxWidth: "48ch" }}>
              Elige tu aeropuerto y descubre las mejores tarifas que encontramos desde Puerto Rico.
            </p>
          </div>
          <div className="ventanillas" aria-hidden="true">
            {ventanillas.map((o, i) => (
              <div key={o.id} className="ventanilla" style={{ background: ["var(--cian)", "var(--amarillo)", "#b8e8f5"][i], color: "var(--negro)" }}>
                <div>
                  <b>{o.destino}</b>
                  <small>{dinero(o.precioCents)}</small>
                </div>
              </div>
            ))}
            <div className="ventanilla" style={{ background: "var(--negro-2)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/simbolo.svg" alt="" width={110} height={86} />
            </div>
          </div>
          <Buscador origenInicial={perfil.origen} />
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="cabeza-seccion">
            <div>
              <h2 className="titulo-seccion">Viajes por menos de {dinero(tope * 100)}</h2>
              <p className="bajada">Desde {perfil.origen} · ida y vuelta · 1 adulto · económica · precio por persona con tasas.</p>
            </div>
            <Link href={`/explorar?origen=${perfil.origen}`} className="btn btn-oscuro btn-chico">Ver todas</Link>
          </div>
          {desdeOrigen.length ? (
            <Carrusel etiqueta="Ofertas desde tu aeropuerto">
              {desdeOrigen.map((o) => <Destino key={o.id} o={o} />)}
            </Carrusel>
          ) : (
            <div className="vacio">
              <p>Aún no hay ofertas publicadas desde {perfil.origen}.</p>
              <Link href="/alertas" className="btn">Avísame cuando aparezca</Link>
            </div>
          )}
        </div>
      </section>

      {bajaron.length > 0 && (
        <section className="seccion" style={{ paddingTop: 0 }}>
          <div className="contenedor">
            <div className="cabeza-seccion">
              <div>
                <h2 className="titulo-seccion">Bajaron de precio</h2>
                <p className="bajada">Solo marcamos una bajada cuando tenemos un precio anterior del mismo itinerario.</p>
              </div>
            </div>
            <div className="rejilla">
              {bajaron.map((o) => <Pase key={o.id} o={o} />)}
            </div>
          </div>
        </section>
      )}

      {crucerosPublicados.length > 0 && (
        <section className="seccion" style={{ paddingTop: 0 }}>
          <div className="contenedor">
            <div className="cabeza-seccion">
              <div>
                <h2 className="titulo-seccion">Cruceros desde San Juan</h2>
                <p className="bajada">Salidas escogidas por el equipo · precio desde, por persona.</p>
              </div>
              <Link href="/cruceros" className="btn btn-oscuro btn-chico">Ver cruceros</Link>
            </div>
            <Carrusel etiqueta="Cruceros desde San Juan">
              {crucerosPublicados.slice(0, 8).map((c) => <TarjetaCrucero key={c.id} c={c} />)}
            </Carrusel>
          </div>
        </section>
      )}

      <section className="seccion oscura">
        <div className="contenedor" style={{ display: "grid", gap: 32 }}>
          <div>
            <h2 className="titulo-seccion">Cómo funciona</h2>
            <p className="bajada">Tres pasos y sin revisar precios todos los días.</p>
          </div>
          <ol className="pasos">
            {PASOS.map(({ titulo, texto }, i) => (
              <li key={titulo}>
                <span className="num">0{i + 1}</span>
                <h3 style={{ fontSize: "1.25rem" }}>{titulo}</h3>
                <p style={{ color: "var(--gris-claro)" }}>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="caja" style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "space-between", background: "var(--amarillo)", padding: 32 }}>
            <div style={{ display: "grid", gap: 8, maxWidth: 560 }}>
              <h2 style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.25rem)" }}>Premium por {dinero(PREMIUM.precioCents)} al mes</h2>
              <p>Hasta {PREMIUM.alertasActivas} alertas con tu aeropuerto, tu presupuesto y tus meses. Cancelas cuando quieras desde tu perfil.</p>
            </div>
            <Link href="/membresia" className="btn btn-oscuro">Ver la membresía</Link>
          </div>
        </div>
      </section>
    </>
  );
}
