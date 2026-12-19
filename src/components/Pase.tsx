"use client";

import Link from "next/link";
import type { Oferta } from "@/lib/data";
import { ahorro, dinero, noches, rangoFechas } from "@/lib/format";
import { IconoAvion } from "./Iconos";

export function Pase({ o }: { o: Oferta }) {
  const a = ahorro(o);
  const n = noches(o);
  return (
    <Link href={`/ofertas/${o.id}`} className="pase" aria-label={`${o.ciudad} desde ${o.origen}, ${dinero(o.precioCents)} por persona`}>
      <div className="pase-arriba">
        <div className="etiquetas">
          {o.ejemplo && <span className="chip">Ejemplo</span>}
          {a && <span className="chip chip-amarillo">Bajó {a.pct}%</span>}
          {o.escalas === 0 ? <span className="chip chip-cian">Directo</span> : <span className="chip">{o.escalas} escala</span>}
        </div>
        <div className="pase-ruta">
          <span>{o.origen}</span>
          <IconoAvion />
          <span>{o.destino}</span>
        </div>
        <div>
          <div className="pase-ciudad">{o.ciudad}</div>
          <div className="pase-meta">
            {rangoFechas(o)}
            {n ? ` · ${n} noches` : ""}
          </div>
        </div>
      </div>
      <div className="pase-abajo">
        <div className="pase-meta">
          {o.aerolinea}
          <br />
          {o.regreso ? "Ida y vuelta" : "Solo ida"}
        </div>
        <div className="precio" style={{ textAlign: "right" }}>
          {dinero(o.precioCents)}
          <small>por persona, tasas incl.</small>
        </div>
      </div>
    </Link>
  );
}
