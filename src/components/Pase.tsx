"use client";

import Link from "next/link";
import type { Oferta } from "@/lib/data";
import { ORIGENES } from "@/lib/data";
import { ahorro, diaCorto, dinero, noches, nombreAerolinea } from "@/lib/format";
import { IconoAvion } from "./Iconos";

function iniciales(aero: string) {
  return aero.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function ciudadOrigen(c: string) {
  return ORIGENES.find((a) => a.codigo === c)?.ciudad ?? c;
}

/** Pase de abordar: la tarjeta principal de una oferta. */
export function Pase({ o }: { o: Oferta }) {
  const a = ahorro(o);
  const n = noches(o);
  return (
    <Link href={`/ofertas/${o.id}`} className="pase" aria-label={`${ciudadOrigen(o.origen)} a ${o.ciudad}, ${dinero(o.precioCents)} por persona`}>
      <div className="pase-cab">
        <span className="aero"><i aria-hidden="true">{iniciales(nombreAerolinea(o.aerolinea))}</i>{nombreAerolinea(o.aerolinea)}</span>
        <span className="etiquetas">
          {o.ejemplo && <span className="chip">Ejemplo</span>}
          {a && <span className="chip chip-amarillo">Bajó {a.pct}%</span>}
        </span>
      </div>
      <div className="pase-ruta">
        <div>
          <div className="cod">{o.origen}</div>
          <div className="ciu">{ciudadOrigen(o.origen)}</div>
        </div>
        <div className="trayecto" aria-hidden="true">
          <span><IconoAvion />{o.escalas === 0 ? "Directo" : `${o.escalas} escala`}</span>
        </div>
        <div className="der">
          <div className="cod">{o.destino}</div>
          <div className="ciu">{o.ciudad}</div>
        </div>
      </div>
      <dl className="pase-datos">
        <div><dt>Sale</dt><dd>{diaCorto(o.salida)}</dd></div>
        <div><dt>Vuelve</dt><dd>{o.regreso ? diaCorto(o.regreso) : "—"}</dd></div>
        <div><dt>Noches</dt><dd>{n ?? "—"}</dd></div>
        <div className="asiento"><dt>Desde</dt><dd>{dinero(o.precioCents)}</dd></div>
      </dl>
    </Link>
  );
}

const ARTE: Record<string, string> = {
  "Estados Unidos": "arte-estados-unidos",
  Caribe: "arte-caribe",
  "Latinoamérica": "arte-latinoamerica",
  Europa: "arte-europa",
  "Canadá": "arte-canada",
};

/** Tarjeta de destino para el carrusel (estilo buscador). */
export function Destino({ o }: { o: Oferta }) {
  const a = ahorro(o);
  return (
    <Link href={`/ofertas/${o.id}`} className="destino" aria-label={`${o.ciudad}, desde ${dinero(o.precioCents)}`}>
      <div className={`destino-arte ${ARTE[o.region] ?? "arte-caribe"}`}>
        <span className="etiquetas">
          {o.ejemplo && <span className="chip chip-blanco">Ejemplo</span>}
          {a && <span className="chip chip-negro">−{a.pct}%</span>}
        </span>
        <IconoAvion className="avion" />
        <span className="codigo" aria-hidden="true">{o.destino}</span>
      </div>
      <div className="destino-cuerpo">
        <h3>{o.ciudad}</h3>
        <p className="meta">{o.escalas === 0 ? "Directo" : `${o.escalas} escala`} · {nombreAerolinea(o.aerolinea)}</p>
        <p className="meta">{diaCorto(o.salida)} ▸ {o.regreso ? diaCorto(o.regreso) : "solo ida"}</p>
        <p className="desde">desde {dinero(o.precioCents)} <small>por persona</small></p>
      </div>
    </Link>
  );
}
