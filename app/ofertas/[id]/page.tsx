"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { IconoAvion, IconoCheck, IconoExterno } from "@/components/Iconos";
import { ORIGENES } from "@/lib/data";
import { ahorro, dinero, enlaceGoogleFlights, fechaLarga, noches, revisado } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function Detalle() {
  const { id } = useParams<{ id: string }>();
  const { ofertas, guardados, alternarGuardado, listo } = useStore();
  const [aviso, setAviso] = useState(false);
  const o = ofertas.find((x) => x.id === id);

  if (!listo) return <div className="contenedor seccion">Cargando…</div>;
  if (!o || o.estado === "borrador" || o.estado === "revisada") {
    return (
      <div className="contenedor seccion">
        <div className="vacio">
          <h1 style={{ fontSize: "1.75rem" }}>No encontramos esta oferta</h1>
          <Link className="btn" href="/explorar">Ver ofertas</Link>
        </div>
      </div>
    );
  }

  const vencida = o.estado === "vencida";
  const guardada = guardados.includes(o.id);
  const a = ahorro(o);
  const n = noches(o);
  const ciudadOrigen = ORIGENES.find((x) => x.codigo === o.origen)?.ciudad ?? o.origen;

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 24, maxWidth: 880 }}>
      <Link href={`/explorar?origen=${o.origen}`} className="btn-texto" style={{ justifySelf: "start", paddingLeft: 0 }}>
        ← Volver a las ofertas
      </Link>

      <article className="pase" style={{ cursor: "default" }} aria-labelledby="titulo-oferta">
        <div className="pase-arriba" style={{ padding: 24, gap: 16 }}>
          <div className="etiquetas">
            {o.ejemplo && <span className="chip">Ejemplo de oferta</span>}
            {vencida && <span className="chip chip-negro">Tarifa vencida</span>}
            {a && !vencida && <span className="chip chip-amarillo">Bajó {a.pct}% · antes {dinero(o.precioAnteriorCents!)}</span>}
          </div>
          <h1 id="titulo-oferta" style={{ fontSize: "clamp(2rem, 6vw, 3.5rem)" }}>{o.ciudad}</h1>
          <div className="pase-ruta" style={{ fontSize: "1.75rem" }}>
            <span>{o.origen}</span>
            <IconoAvion />
            <span>{o.destino}</span>
          </div>
          <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, margin: 0 }}>
            {[
              ["Sale", `${fechaLarga(o.salida)} desde ${ciudadOrigen}`],
              ["Regresa", o.regreso ? fechaLarga(o.regreso) : "Solo ida"],
              ["Estancia", n ? `${n} noches` : "—"],
              ["Aerolínea", o.aerolinea],
              ["Escalas", o.escalas === 0 ? "Directo" : `${o.escalas} escala`],
              ["Equipaje", o.equipaje],
            ].map(([k, v]) => (
              <div key={k}>
                <dt style={{ fontSize: ".8125rem", fontWeight: 700, color: "var(--gris)" }}>{k}</dt>
                <dd style={{ margin: 0, fontWeight: 700 }}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="pase-abajo" style={{ padding: 24, flexWrap: "wrap" }}>
          <div className="pase-meta">
            Vende: <strong>{o.fuente}</strong>
            <br />
            Revisado: {revisado(o.revisadoEn)}
          </div>
          <div className="precio" style={{ fontSize: "2.25rem", textAlign: "right", textDecoration: vencida ? "line-through" : undefined }}>
            {dinero(o.precioCents)}
            <small>por persona · ida y vuelta · tasas incluidas</small>
          </div>
        </div>
      </article>

      {vencida ? (
        <div className="caja" style={{ display: "grid", gap: 16 }}>
          <p style={{ fontWeight: 700 }}>Esta tarifa ya no está disponible. Activa una alerta para la próxima salida desde {ciudadOrigen}.</p>
          <Link className="btn" href={`/alertas?origen=${o.origen}&region=${encodeURIComponent(o.region)}`} style={{ justifySelf: "start" }}>
            Crear alerta
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <button type="button" className="btn" onClick={() => setAviso(true)} aria-expanded={aviso} aria-controls="salida-proveedor">
            Ver en el proveedor <IconoExterno />
          </button>
          <button type="button" className="btn btn-sec" onClick={() => alternarGuardado(o.id)} aria-pressed={guardada}>
            {guardada ? <><IconoCheck /> Guardada</> : "Guardar"}
          </button>
          <Link className="btn btn-sec" href={`/alertas?origen=${o.origen}&region=${encodeURIComponent(o.region)}&max=${Math.ceil(o.precioCents / 100)}`}>
            Avísame si baja
          </Link>
        </div>
      )}

      {aviso && !vencida && (
        <div id="salida-proveedor" className="caja" role="region" aria-label="Antes de salir" style={{ display: "grid", gap: 16, background: "var(--cian)" }}>
          <h2 style={{ fontSize: "1.375rem" }}>Antes de salir</h2>
          <p>
            Vas a buscar este vuelo en Google Flights. El boleto lo vende <strong>{o.fuente}</strong> y lo pagas allí. Los precios y la
            disponibilidad cambian: confirma el total, el equipaje y las condiciones antes de pagar. Cambios y reembolsos se gestionan con el vendedor.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a className="btn btn-oscuro" href={enlaceGoogleFlights(o)} target="_blank" rel="noopener noreferrer">
              Abrir Google Flights <IconoExterno />
            </a>
            <button type="button" className="btn btn-sec" onClick={() => setAviso(false)}>Seguir aquí</button>
          </div>
        </div>
      )}
    </div>
  );
}
