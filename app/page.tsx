"use client";

import Link from "next/link";
import { Buscador } from "@/components/Buscador";
import { Pase } from "@/components/Pase";
import { IconoBrujula, IconoCampana, IconoExterno } from "@/components/Iconos";
import { PREMIUM } from "@/lib/data";
import { ahorro, dinero } from "@/lib/format";
import { useStore } from "@/lib/store";

const PASOS = [
  { Icono: IconoBrujula, titulo: "Explora", texto: "Elige tu aeropuerto y mira las tarifas que encontramos y revisamos para las próximas semanas." },
  { Icono: IconoCampana, titulo: "Únete", texto: `Con Premium te avisamos cuando aparece un vuelo dentro de tu presupuesto. ${dinero(PREMIUM.precioCents)} al mes.` },
  { Icono: IconoExterno, titulo: "Viaja", texto: "Reservas directo con la aerolínea o agencia. Te decimos quién vende el vuelo antes de salir." },
];

export default function Inicio() {
  const { publicadas, perfil } = useStore();
  const desdeOrigen = publicadas.filter((o) => o.origen === perfil.origen);
  const baratas = desdeOrigen.slice(0, 6);
  const bajaron = desdeOrigen.filter((o) => ahorro(o)).slice(0, 3);

  return (
    <>
      <section style={{ background: "var(--amarillo)", borderBottom: "2px solid var(--negro)" }}>
        <div className="contenedor" style={{ padding: "48px 16px 56px", display: "grid", gap: 32 }}>
          <div style={{ display: "grid", gap: 16, maxWidth: 720 }}>
            <span className="chip chip-negro" style={{ justifySelf: "start" }}>
              Club de vuelos desde Puerto Rico
            </span>
            <h1 style={{ fontSize: "clamp(2.25rem, 6vw, 4rem)" }}>¿Adónde sale barato volar hoy?</h1>
            <p style={{ fontSize: "1.125rem", maxWidth: "52ch" }}>
              Elige tu aeropuerto y descubre las mejores tarifas que encontramos. Viaja más. Paga menos.
            </p>
          </div>
          <Buscador origenInicial={perfil.origen} />
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor" style={{ display: "grid", gap: 24 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: 16 }}>
            <div>
              <h2 className="titulo-seccion">Los precios más bajos encontrados</h2>
              <p className="bajada">
                Desde {perfil.origen} · ida y vuelta · 1 adulto · económica. Ordenado por precio.
              </p>
            </div>
            <Link href={`/explorar?origen=${perfil.origen}`} className="btn btn-sec btn-chico">
              Ver todas
            </Link>
          </div>
          {baratas.length ? (
            <div className="rejilla">
              {baratas.map((o) => (
                <Pase key={o.id} o={o} />
              ))}
            </div>
          ) : (
            <div className="vacio">
              <p>Aún no hay ofertas publicadas desde {perfil.origen}.</p>
              <Link href="/alertas" className="btn">Crear una alerta</Link>
            </div>
          )}
        </div>
      </section>

      {bajaron.length > 0 && (
        <section className="seccion" style={{ paddingTop: 0 }}>
          <div className="contenedor" style={{ display: "grid", gap: 24 }}>
            <div>
              <h2 className="titulo-seccion">Bajaron de precio</h2>
              <p className="bajada">Solo marcamos una bajada cuando tenemos un precio anterior del mismo itinerario.</p>
            </div>
            <div className="rejilla">
              {bajaron.map((o) => (
                <Pase key={o.id} o={o} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="seccion" style={{ background: "var(--negro)", color: "var(--marfil)" }}>
        <div className="contenedor" style={{ display: "grid", gap: 32 }}>
          <h2 className="titulo-seccion">Cómo funciona</h2>
          <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            {PASOS.map(({ Icono, titulo, texto }, i) => (
              <li key={titulo} style={{ border: "2px solid var(--marfil)", borderRadius: 16, padding: 24, display: "grid", gap: 12 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--amarillo)", fontWeight: 900, fontSize: "1.25rem" }}>
                  <Icono className="" />
                  0{i + 1} {titulo}
                </span>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="caja" style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "space-between", background: "var(--cian)" }}>
            <div style={{ display: "grid", gap: 8, maxWidth: 560 }}>
              <h2 style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.25rem)" }}>Premium por {dinero(PREMIUM.precioCents)} al mes</h2>
              <p>Hasta {PREMIUM.alertasActivas} alertas activas con tu aeropuerto, tu presupuesto y tus meses. Cancelas cuando quieras desde tu perfil.</p>
            </div>
            <Link href="/membresia" className="btn">Ver la membresía</Link>
          </div>
        </div>
      </section>
    </>
  );
}
