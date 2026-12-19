"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { IconoBarco, IconoExterno, IconoIzq } from "@/components/Iconos";
import { enlaceExpedia, regresoCrucero } from "@/lib/cruceros";
import { diaCorto, dinero, fechaLarga, revisado } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function DetalleCrucero() {
  const { id } = useParams<{ id: string }>();
  const { cruceros, listo, remotoListo } = useStore();
  const c = cruceros.find((x) => x.id === id);

  if (!listo || (!c && !remotoListo)) return <div className="contenedor seccion">Cargando…</div>;
  if (!c || c.estado === "borrador") {
    return (
      <div className="contenedor seccion">
        <div className="vacio">
          <h1 style={{ fontSize: "1.75rem" }}>No encontramos este crucero</h1>
          <Link className="btn" href="/cruceros">Ver cruceros</Link>
        </div>
      </div>
    );
  }

  const vencido = c.estado === "vencido";
  const regreso = regresoCrucero(c);
  const { url, afiliado } = enlaceExpedia(c);
  const baja = c.precioAnteriorCents && c.precioAnteriorCents > c.precioCents ? Math.round((1 - c.precioCents / c.precioAnteriorCents) * 100) : null;

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 24, maxWidth: 960 }}>
      <Link href="/cruceros" className="btn btn-sec btn-chico" style={{ justifySelf: "start" }}>
        <IconoIzq /> Cruceros
      </Link>

      <article className="pase-grande" aria-labelledby="titulo-crucero">
        <div className="principal">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontWeight: 900, letterSpacing: ".12em", fontSize: ".8125rem", display: "flex", gap: 8, alignItems: "center" }}><IconoBarco /> CRUCERO</span>
            <span className="etiquetas">
              {c.ejemplo && <span className="chip">Ejemplo</span>}
              {vencido && <span className="chip chip-amarillo">Ya no disponible</span>}
              {baja && !vencido && <span className="chip chip-amarillo">Bajó {baja}% · antes {dinero(c.precioAnteriorCents!)}</span>}
            </span>
          </div>
          <div>
            <p style={{ color: "var(--gris-claro)", fontWeight: 700 }}>{c.naviera} · {c.barco}</p>
            <h1 id="titulo-crucero" style={{ fontSize: "clamp(1.75rem, 5vw, 2.75rem)" }}>{c.destino}</h1>
            <p style={{ color: "var(--gris-claro)" }}>{c.noches} noches · sale y regresa a {c.puerto}</p>
          </div>
          <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 16, margin: 0 }}>
            {[
              ["Sale", fechaLarga(c.salida)],
              ["Regresa", fechaLarga(regreso)],
              ["Cabina", c.cabina],
              ["Incluye", c.incluye],
            ].map(([k, v]) => (
              <div key={k} className="campo-pase"><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="talon">
          <dl style={{ margin: 0, display: "grid", gap: 14 }}>
            <div className="campo-pase"><dt>Reserva en</dt><dd>Expedia</dd></div>
            <div className="campo-pase"><dt>Revisado</dt><dd>{revisado(c.revisadoEn)}</dd></div>
            <div className="campo-pase"><dt>Fechas</dt><dd>{diaCorto(c.salida)} ▸ {diaCorto(regreso)}</dd></div>
          </dl>
          <div className="asiento" style={{ justifySelf: "stretch", textAlign: "left", textDecoration: vencido ? "line-through" : undefined }}>
            <dt style={{ fontSize: ".625rem", fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>Desde, por persona</dt>
            <dd style={{ margin: 0, fontSize: "2.25rem", fontWeight: 900, lineHeight: 1.1 }}>{dinero(c.precioCents)}</dd>
            <span style={{ fontSize: ".75rem", fontWeight: 600 }}>Cabina {c.cabina.toLowerCase()} · ocupación doble</span>
          </div>
        </div>
      </article>

      <section className="caja" aria-labelledby="t-itinerario" style={{ display: "grid", gap: 16 }}>
        <h2 id="t-itinerario" style={{ fontSize: "1.375rem" }}>Itinerario</h2>
        <ol className="itinerario">
          {c.escalas.map((e, i) => (
            <li key={`${e}-${i}`} className={i === 0 || i === c.escalas.length - 1 ? "puerto" : undefined}>
              <span>{e}{i === 0 ? " · salida" : i === c.escalas.length - 1 ? " · regreso" : ""}</span>
            </li>
          ))}
        </ol>
      </section>

      {vencido ? (
        <div className="caja" style={{ display: "grid", gap: 16 }}>
          <p style={{ fontWeight: 700 }}>Este crucero ya no está disponible a este precio.</p>
          <Link className="btn" href="/cruceros" style={{ justifySelf: "start" }}>Ver otros cruceros</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          <a className="btn btn-bloque" style={{ minHeight: 56, fontSize: "1.0625rem" }} href={url} target="_blank" rel={afiliado ? "noopener noreferrer sponsored" : "noopener noreferrer"}>
            Ver en Expedia <IconoExterno />
          </a>
          <p className="ayuda" style={{ textAlign: "center" }}>
            {!afiliado && "Te llevamos a Expedia con este puerto, naviera y fecha ya buscados. "}
            El precio cambia según la cabina y la fecha. Confirma el total, las tasas portuarias y las propinas antes de pagar.
            {afiliado && " Si reservas, podemos recibir una comisión sin costo extra para ti."}
          </p>
        </div>
      )}
    </div>
  );
}
