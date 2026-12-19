"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { IconoAvion, IconoCheck, IconoExterno, IconoIzq } from "@/components/Iconos";
import { ORIGENES } from "@/lib/data";
import { ahorro, diaCorto, dinero, enlaceGoogleFlights, fechaLarga, noches, revisado, nombreAerolinea } from "@/lib/format";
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
    <div className="contenedor seccion" style={{ display: "grid", gap: 24, maxWidth: 960 }}>
      <Link href={`/explorar?origen=${o.origen}`} className="btn btn-sec btn-chico" style={{ justifySelf: "start" }}>
        <IconoIzq /> Ofertas
      </Link>

      <article className="pase-grande" aria-labelledby="titulo-oferta">
        <div className="principal">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontWeight: 900, letterSpacing: ".12em", fontSize: ".8125rem" }}>PASE DE OFERTA</span>
            <span className="etiquetas">
              {o.ejemplo && <span className="chip">Ejemplo</span>}
              {vencida && <span className="chip chip-amarillo">Tarifa vencida</span>}
              {a && !vencida && <span className="chip chip-amarillo">Bajó {a.pct}% · antes {dinero(o.precioAnteriorCents!)}</span>}
            </span>
          </div>
          <h1 id="titulo-oferta" className="sr">Vuelo de {ciudadOrigen} a {o.ciudad}</h1>
          <div className="pase-ruta" style={{ padding: 0 }}>
            <div>
              <div className="cod">{o.origen}</div>
              <div className="ciu" style={{ color: "var(--gris-claro)" }}>{ciudadOrigen}</div>
            </div>
            <div className="trayecto" aria-hidden="true">
              <span><IconoAvion />{o.escalas === 0 ? "Directo" : `${o.escalas} escala`}</span>
            </div>
            <div className="der">
              <div className="cod">{o.destino}</div>
              <div className="ciu" style={{ color: "var(--gris-claro)" }}>{o.ciudad}, {o.pais}</div>
            </div>
          </div>
          <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 16, margin: 0 }}>
            {[
              ["Sale", fechaLarga(o.salida)],
              ["Regresa", o.regreso ? fechaLarga(o.regreso) : "Solo ida"],
              ["Estancia", n ? `${n} noches` : "—"],
              ["Aerolínea", nombreAerolinea(o.aerolinea)],
              ["Equipaje", o.equipaje],
            ].map(([k, v]) => (
              <div key={k} className="campo-pase"><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="talon">
          <dl style={{ margin: 0, display: "grid", gap: 14 }}>
            <div className="campo-pase"><dt>Vende</dt><dd>{o.fuente}</dd></div>
            <div className="campo-pase"><dt>Revisado</dt><dd>{revisado(o.revisadoEn)}</dd></div>
            <div className="campo-pase"><dt>Fechas</dt><dd>{diaCorto(o.salida)} ▸ {o.regreso ? diaCorto(o.regreso) : "—"}</dd></div>
          </dl>
          <div className="asiento" style={{ justifySelf: "stretch", textAlign: "left", textDecoration: vencida ? "line-through" : undefined }}>
            <dt style={{ fontSize: ".625rem", fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>Por persona</dt>
            <dd style={{ margin: 0, fontSize: "2.25rem", fontWeight: 900, lineHeight: 1.1 }}>{dinero(o.precioCents)}</dd>
            <span style={{ fontSize: ".75rem", fontWeight: 600 }}>{o.regreso ? "Ida y vuelta" : "Solo ida"} · tasas incluidas</span>
          </div>
        </div>
      </article>

      {vencida ? (
        <div className="caja" style={{ display: "grid", gap: 16 }}>
          <p style={{ fontWeight: 700 }}>Esta tarifa ya no está disponible. Activa una alerta para la próxima salida desde {ciudadOrigen}.</p>
          <Link className="btn" href={`/alertas?origen=${o.origen}&region=${encodeURIComponent(o.region)}`} style={{ justifySelf: "start" }}>Crear alerta</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          <button type="button" className="btn btn-bloque" style={{ minHeight: 56, fontSize: "1.0625rem" }} onClick={() => setAviso(true)} aria-expanded={aviso} aria-controls="salida-proveedor">
            Ver en el proveedor <IconoExterno />
          </button>
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
            <button type="button" className="btn btn-sec" onClick={() => alternarGuardado(o.id)} aria-pressed={guardada}>
              {guardada ? <><IconoCheck /> Guardada</> : "Guardar"}
            </button>
            <Link className="btn btn-sec" href={`/alertas?origen=${o.origen}&region=${encodeURIComponent(o.region)}&max=${Math.ceil(o.precioCents / 100)}`}>
              Avísame si baja
            </Link>
          </div>
          <p className="ayuda" style={{ textAlign: "center" }}>Los precios cambian. Confírmalo con el vendedor antes de pagar.</p>
        </div>
      )}

      {aviso && !vencida && (
        <div id="salida-proveedor" className="caja" role="region" aria-label="Antes de salir" style={{ display: "grid", gap: 16, background: "var(--cian-claro)" }}>
          <h2 style={{ fontSize: "1.375rem" }}>Antes de salir</h2>
          <p>
            {o.enlace ? <>Vas a ver este vuelo en <strong>{o.fuente}</strong>. Si compras, podemos recibir una comisión sin costo extra para ti.</> : <>Vas a buscar este vuelo en Google Flights. El boleto lo vende <strong>{o.fuente}</strong> y lo pagas allí.</>} Confirma el total, el
            equipaje y las condiciones antes de pagar. Cambios y reembolsos se gestionan con el vendedor.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {o.enlace && /^https:\/\/(www\.)?aviasales\.com\//.test(o.enlace) && (
              <a className="btn btn-oscuro" href={o.enlace} target="_blank" rel="noopener noreferrer sponsored">Abrir {o.fuente} <IconoExterno /></a>
            )}
            <a className={o.enlace ? "btn btn-sec" : "btn btn-oscuro"} href={enlaceGoogleFlights(o)} target="_blank" rel="noopener noreferrer">{o.enlace ? "Comparar en Google Flights" : "Abrir Google Flights"} <IconoExterno /></a>
            <button type="button" className="btn btn-sec" onClick={() => setAviso(false)}>Seguir aquí</button>
          </div>
        </div>
      )}
    </div>
  );
}
