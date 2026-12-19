"use client";

import Link from "next/link";
import { regresoCrucero, type Crucero } from "@/lib/cruceros";
import { diaCorto, dinero } from "@/lib/format";
import { IconoBarco } from "./Iconos";

const ARTE: Record<string, string> = {
  "Royal Caribbean": "arte-mar", Carnival: "arte-caribe", Celebrity: "arte-europa", MSC: "arte-estados-unidos",
  Norwegian: "arte-latinoamerica", "Virgin Voyages": "arte-canada",
};

export function textoEscalas(c: Crucero, max = 3): string {
  const intermedias = c.escalas.filter((e, i) => !(i === 0 || i === c.escalas.length - 1) || e !== c.puerto);
  const lista = intermedias.length ? intermedias : c.escalas;
  return lista.length > max ? `${lista.slice(0, max).join(" · ")} y ${lista.length - max} más` : lista.join(" · ");
}

/** Tarjeta de crucero (misma familia visual que las tarjetas de destino). */
export function TarjetaCrucero({ c }: { c: Crucero }) {
  const baja = c.precioAnteriorCents && c.precioAnteriorCents > c.precioCents ? Math.round((1 - c.precioCents / c.precioAnteriorCents) * 100) : null;
  return (
    <Link href={`/cruceros/${c.id}`} className="destino crucero" aria-label={`${c.destino} con ${c.naviera}, ${c.noches} noches desde ${c.puerto}, desde ${dinero(c.precioCents)}`}>
      <div className={`destino-arte ${ARTE[c.naviera] ?? "arte-mar"}`}>
        <span className="etiquetas">
          {c.ejemplo && <span className="chip chip-blanco">Ejemplo</span>}
          {baja && <span className="chip chip-negro">−{baja}%</span>}
        </span>
        <IconoBarco className="avion" />
        <span className="noches" aria-hidden="true"><b>{c.noches}</b> noches</span>
      </div>
      <div className="destino-cuerpo">
        <p className="meta" style={{ fontWeight: 700, color: "var(--negro)" }}>{c.naviera}</p>
        <h3>{c.destino}</h3>
        <p className="meta">Sale de {c.puerto} · {diaCorto(c.salida)} ▸ {diaCorto(regresoCrucero(c))}</p>
        <p className="meta">{textoEscalas(c)}</p>
        <p className="desde">desde {dinero(c.precioCents)} <small>por persona · cabina {c.cabina.toLowerCase()}</small></p>
      </div>
    </Link>
  );
}
