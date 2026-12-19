"use client";

// Cargar cruceros. Como en ofertas, en esta versión se guarda en el navegador.
// Para que todos los vean: agrégalos en Supabase → Table Editor → cruceros (mismos campos).

import { useState } from "react";
import { NAVIERAS, enlaceExpedia, esEnlaceExpedia, type Crucero, type EstadoCrucero } from "@/lib/cruceros";
import { diaCorto, dinero, revisado } from "@/lib/format";
import { useStore } from "@/lib/store";

const VACIO = {
  naviera: "Royal Caribbean", barco: "", puerto: "San Juan", destino: "", escalas: "", salida: "", noches: "7",
  precio: "", precioAnterior: "", cabina: "Interior", incluye: "Comidas principales y entretenimiento a bordo", enlace: "", venceEn: "",
};
const SIGUIENTE: Record<EstadoCrucero, EstadoCrucero | null> = { borrador: "publicado", publicado: "vencido", vencido: null };
const ACCION: Record<EstadoCrucero, string> = { borrador: "Publicar", publicado: "Retirar", vencido: "" };

function slug(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function AdminCruceros() {
  const { cruceros, crucerosPropios, guardarCrucero, borrarCrucero } = useStore();
  const [f, setF] = useState(VACIO);
  const [errores, setErrores] = useState<string[]>([]);
  const [estado, setEstado] = useState("");
  const propios = new Set(crucerosPropios.map((c) => c.id));
  const set = (k: keyof typeof VACIO) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    const err: string[] = [];
    if (!f.barco.trim()) err.push("Falta el nombre del barco.");
    if (!f.destino.trim()) err.push("Falta el destino, por ejemplo Caribe Sur.");
    if (!f.salida) err.push("Falta la fecha de salida.");
    const noches = Number(f.noches);
    if (!Number.isInteger(noches) || noches < 1 || noches > 60) err.push("Las noches deben ser un número entre 1 y 60.");
    const precio = Math.round(Number(f.precio) * 100);
    if (!precio || precio <= 0) err.push("Escribe el precio desde, por persona.");
    const anterior = f.precioAnterior ? Math.round(Number(f.precioAnterior) * 100) : null;
    if (anterior !== null && anterior <= precio) err.push("El precio anterior debe ser mayor que el actual, o déjalo vacío.");
    const enlace = f.enlace.trim();
    if (enlace && !esEnlaceExpedia(enlace)) err.push("El enlace debe ser de Expedia (https://www.expedia.com/…).");
    if (!f.venceEn) err.push("Falta la fecha de vencimiento.");
    setErrores(err);
    if (err.length) return;

    const escalas = f.escalas.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
    const c: Crucero = {
      id: `${slug(f.naviera)}-${slug(f.destino)}-${f.salida}`,
      naviera: f.naviera, barco: f.barco.trim(), puerto: f.puerto.trim() || "San Juan", destino: f.destino.trim(),
      escalas: escalas.length ? escalas : [f.puerto.trim() || "San Juan"], salida: f.salida, noches,
      precioCents: precio, precioAnteriorCents: anterior, cabina: f.cabina.trim() || "Interior", incluye: f.incluye.trim(),
      enlace: enlace || null, revisadoEn: new Date().toISOString(), venceEn: f.venceEn, estado: "borrador", ejemplo: false,
    };
    guardarCrucero(c);
    setF(VACIO);
    setEstado(`Guardado como borrador: ${c.naviera} · ${c.destino}.`);
  }

  return (
    <section aria-labelledby="t-cruceros" style={{ display: "grid", gap: 24 }}>
      <div>
        <h2 id="t-cruceros" className="titulo-seccion">Cargar cruceros</h2>
        <p className="bajada">Pega el enlace de Expedia de cada crucero. Si lo dejas vacío, el botón abre la búsqueda de Expedia con el puerto, la naviera y la fecha de ese crucero (sin comisión).</p>
      </div>
      <form onSubmit={guardar} noValidate className="caja" style={{ display: "grid", gap: 16 }} aria-label="Nuevo crucero">
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <div className="campo"><label htmlFor="c-nav">Naviera</label>
            <select id="c-nav" value={f.naviera} onChange={set("naviera")}>{NAVIERAS.map((n) => <option key={n}>{n}</option>)}</select></div>
          <div className="campo"><label htmlFor="c-barco">Barco</label><input id="c-barco" value={f.barco} onChange={set("barco")} placeholder="Freedom of the Seas" /></div>
          <div className="campo"><label htmlFor="c-puerto">Puerto de salida</label><input id="c-puerto" value={f.puerto} onChange={set("puerto")} /></div>
          <div className="campo"><label htmlFor="c-dest">Destino</label><input id="c-dest" value={f.destino} onChange={set("destino")} placeholder="Caribe Sur" /></div>
          <div className="campo"><label htmlFor="c-salida">Salida</label><input id="c-salida" type="date" value={f.salida} onChange={set("salida")} /></div>
          <div className="campo"><label htmlFor="c-noches">Noches</label><input id="c-noches" inputMode="numeric" value={f.noches} onChange={set("noches")} /></div>
          <div className="campo"><label htmlFor="c-precio">Desde, por persona (US$)</label><input id="c-precio" inputMode="decimal" value={f.precio} onChange={set("precio")} placeholder="649" /></div>
          <div className="campo"><label htmlFor="c-ant">Precio anterior (US$)</label><input id="c-ant" inputMode="decimal" value={f.precioAnterior} onChange={set("precioAnterior")} /><span className="ayuda">Opcional</span></div>
          <div className="campo"><label htmlFor="c-cab">Cabina</label><input id="c-cab" value={f.cabina} onChange={set("cabina")} /></div>
          <div className="campo"><label htmlFor="c-vence">Vence</label><input id="c-vence" type="date" value={f.venceEn} onChange={set("venceEn")} /></div>
        </div>
        <div className="campo"><label htmlFor="c-escalas">Escalas (separadas por coma)</label><input id="c-escalas" value={f.escalas} onChange={set("escalas")} placeholder="San Juan, Aruba, Curazao, Bonaire, San Juan" /></div>
        <div className="campo"><label htmlFor="c-incluye">Incluye</label><input id="c-incluye" value={f.incluye} onChange={set("incluye")} /></div>
        <div className="campo"><label htmlFor="c-enlace">Enlace de Expedia</label><input id="c-enlace" value={f.enlace} onChange={set("enlace")} placeholder="https://www.expedia.com/…" /><span className="ayuda">Abre el crucero en Expedia y copia la dirección (…/swift/cruise/package/…). Cuando Expedia te apruebe, conviértela en enlace de afiliado.</span></div>
        {errores.length > 0 && <ul role="alert" style={{ margin: 0, paddingLeft: 20, color: "#9b1c1c", fontWeight: 700 }}>{errores.map((e) => <li key={e}>{e}</li>)}</ul>}
        <button type="submit" className="btn" style={{ justifySelf: "start" }}>Guardar borrador</button>
        <p role="status" style={{ fontWeight: 700 }}>{estado}</p>
      </form>

      <div style={{ overflowX: "auto" }} className="caja">
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760, fontSize: ".9375rem" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "2px solid var(--negro)" }}>
              {["Estado", "Crucero", "Salida", "Desde", "Enlace", "Revisado", ""].map((h) => <th key={h} scope="col" style={{ padding: "10px 8px" }}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {cruceros.map((c) => (
              <tr key={c.id} style={{ borderBottom: "1px solid var(--linea)" }}>
                <td style={{ padding: "10px 8px" }}><span className={c.estado === "publicado" ? "chip chip-cian" : c.estado === "vencido" ? "chip chip-negro" : "chip chip-amarillo"}>{c.estado}</span>{c.ejemplo && <span className="chip" style={{ marginLeft: 4 }}>ejemplo</span>}</td>
                <td style={{ padding: "10px 8px", fontWeight: 700 }}>{c.naviera} <span style={{ fontWeight: 500 }}>{c.destino} · {c.noches} n</span></td>
                <td style={{ padding: "10px 8px" }}>{diaCorto(c.salida)}</td>
                <td style={{ padding: "10px 8px", fontWeight: 700 }}>{dinero(c.precioCents)}</td>
                <td style={{ padding: "10px 8px" }}>{enlaceExpedia(c).afiliado ? "Afiliado ✓" : "[PENDIENTE]"}</td>
                <td style={{ padding: "10px 8px" }}>{revisado(c.revisadoEn)}</td>
                <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                  {SIGUIENTE[c.estado] && <button type="button" className="btn btn-sec btn-chico" onClick={() => guardarCrucero({ ...c, estado: SIGUIENTE[c.estado]! })}>{ACCION[c.estado]}</button>}
                  {propios.has(c.id) && !c.ejemplo && <button type="button" className="btn-texto" onClick={() => borrarCrucero(c.id)}>Borrar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
