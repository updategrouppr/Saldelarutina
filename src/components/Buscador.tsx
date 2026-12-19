"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ORIGENES, REGIONES } from "@/lib/data";
import { nombreMes } from "@/lib/format";
import { IconoIntercambio } from "./Iconos";

export const MESES_BUSQUEDA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Buscador en una sola barra: origen ⇄ destino | cuándo | viajeros | Buscar. */
export function Buscador({ origenInicial = "SJU" }: { origenInicial?: string }) {
  const router = useRouter();
  const [origen, setOrigen] = useState(origenInicial);
  const [region, setRegion] = useState("");
  const [mes, setMes] = useState("");

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams({ origen });
    if (region) q.set("region", region);
    if (mes) q.set("mes", mes);
    router.push(`/explorar?${q.toString()}`);
  }

  // El destino es una región, así que "intercambiar" solo rota entre aeropuertos de PR.
  function siguienteOrigen() {
    const i = ORIGENES.findIndex((a) => a.codigo === origen);
    setOrigen(ORIGENES[(i + 1) % ORIGENES.length].codigo);
  }

  return (
    <form onSubmit={buscar} className="barra-busqueda" aria-label="Buscar vuelos">
      <div className="celda">
        <label htmlFor="b-origen">Desde</label>
        <select id="b-origen" value={origen} onChange={(e) => setOrigen(e.target.value)}>
          {ORIGENES.map((a) => (
            <option key={a.codigo} value={a.codigo}>{a.ciudad} ({a.codigo})</option>
          ))}
        </select>
        <button type="button" className="intercambiar" onClick={siguienteOrigen} aria-label="Cambiar aeropuerto de salida">
          <IconoIntercambio />
        </button>
      </div>
      <div className="celda">
        <label htmlFor="b-destino">Hacia</label>
        <select id="b-destino" value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">Cualquier lugar</option>
          {REGIONES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div className="celda">
        <label htmlFor="b-mes">Cuándo</label>
        <select id="b-mes" value={mes} onChange={(e) => setMes(e.target.value)}>
          <option value="">Fechas flexibles</option>
          {MESES_BUSQUEDA.map((m) => <option key={m} value={m}>{cap(nombreMes(m))}</option>)}
        </select>
      </div>
      <div className="celda">
        <span className="etq">Viajeros</span>
        <span className="valor">1 adulto · Económica</span>
      </div>
      <button type="submit" className="btn">Buscar</button>
    </form>
  );
}
