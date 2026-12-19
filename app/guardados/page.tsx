"use client";

import Link from "next/link";
import { useState } from "react";
import { Pase } from "@/components/Pase";
import { useStore } from "@/lib/store";

export default function Guardados() {
  const { guardados, ofertas, listo, alternarGuardado } = useStore();
  const todas = guardados.map((id) => ofertas.find((o) => o.id === id)).filter((o) => !!o);
  const [pestana, setPestana] = useState<"vigentes" | "vencidas">("vigentes");
  const vencidas = todas.filter((o) => o.estado === "vencida");
  const lista = pestana === "vigentes" ? todas.filter((o) => o.estado !== "vencida") : vencidas;

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 24 }}>
      <div>
        <h1 className="titulo-seccion">Guardados</h1>
        <p className="bajada">Las ofertas que marcaste. Si una vence, la dejamos aquí con su estado.</p>
      </div>
      <div className="pestanas" role="tablist" aria-label="Filtrar guardados" style={{ justifySelf: "start" }}>
        <button type="button" role="tab" aria-selected={pestana === "vigentes"} onClick={() => setPestana("vigentes")}>Vigentes<small>{todas.length - vencidas.length}</small></button>
        <button type="button" role="tab" aria-selected={pestana === "vencidas"} onClick={() => setPestana("vencidas")}>Vencidas<small>{vencidas.length}</small></button>
      </div>
      {listo && lista.length === 0 ? (
        <div className="vacio">
          <p>{pestana === "vigentes" ? "No tienes ofertas guardadas vigentes." : "No tienes ofertas vencidas."}</p>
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
