"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ORIGENES, REGIONES } from "@/lib/data";
import { nombreMes } from "@/lib/format";

export const MESES_BUSQUEDA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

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

  return (
    <form onSubmit={buscar} className="caja" style={{ display: "grid", gap: 16, boxShadow: "0 6px 0 #101114" }} aria-label="Buscar vuelos">
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
        <div className="campo">
          <label htmlFor="b-origen">Sales desde</label>
          <select id="b-origen" value={origen} onChange={(e) => setOrigen(e.target.value)}>
            {ORIGENES.map((a) => (
              <option key={a.codigo} value={a.codigo}>
                {a.ciudad} ({a.codigo})
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="b-destino">Destino</label>
          <select id="b-destino" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Cualquier lugar</option>
            {REGIONES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="b-mes">Cuándo</label>
          <select id="b-mes" value={mes} onChange={(e) => setMes(e.target.value)}>
            <option value="">Fechas flexibles</option>
            {MESES_BUSQUEDA.map((m) => (
              <option key={m} value={m}>
                {nombreMes(m)[0].toUpperCase() + nombreMes(m).slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button type="submit" className="btn">
        Buscar vuelos
      </button>
    </form>
  );
}
