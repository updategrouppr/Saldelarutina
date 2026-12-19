"use client";

import Link from "next/link";
import { Pase } from "@/components/Pase";
import { useStore } from "@/lib/store";

export default function Guardados() {
  const { guardados, ofertas, listo, alternarGuardado } = useStore();
  const lista = guardados.map((id) => ofertas.find((o) => o.id === id)).filter((o) => !!o);

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 24 }}>
      <div>
        <h1 className="titulo-seccion">Guardados</h1>
        <p className="bajada">Las ofertas que marcaste. Si una vence, la dejamos aquí con su estado.</p>
      </div>
      {listo && lista.length === 0 ? (
        <div className="vacio">
          <p>No has guardado ofertas todavía.</p>
          <Link className="btn" href="/explorar">Explorar ofertas</Link>
        </div>
      ) : (
        <div className="rejilla">
          {lista.map((o) => (
            <div key={o.id} style={{ display: "grid", gap: 8 }}>
              <Pase o={o} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className={o.estado === "vencida" ? "chip chip-negro" : "chip chip-cian"}>
                  {o.estado === "vencida" ? "Tarifa vencida" : "Vigente"}
                </span>
                <button type="button" className="btn-texto" onClick={() => alternarGuardado(o.id)}>Quitar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
