"use client";

// Panel interno para cargar y publicar ofertas (manual de marca, p. 14).
// En V1 no tiene contraseña y guarda en el navegador. En V2: acceso solo para
// el equipo con segundo factor, base de datos y registro de cambios.

import { useState } from "react";
import { ORIGENES, REGIONES, type EstadoOferta, type Oferta, type Region } from "@/lib/data";
import { ahorro, dinero, rangoFechas, revisado } from "@/lib/format";
import { useStore } from "@/lib/store";
import { AdminCruceros } from "./AdminCruceros";

const VACIA = {
  origen: "SJU", destino: "", ciudad: "", pais: "", region: "Estados Unidos" as Region, aerolinea: "", fuente: "",
  salida: "", regreso: "", precio: "", precioAnterior: "", escalas: "0", equipaje: "", venceEn: "",
};

const SIGUIENTE: Record<EstadoOferta, EstadoOferta | null> = { borrador: "revisada", revisada: "publicada", publicada: "vencida", vencida: null };
const ACCION: Record<EstadoOferta, string> = { borrador: "Marcar revisada", revisada: "Publicar", publicada: "Retirar (vencida)", vencida: "" };

export default function Admin() {
  const { ofertas, guardarOferta, borrarOferta, ofertasPropias } = useStore();
  const [f, setF] = useState(VACIA);
  const [errores, setErrores] = useState<string[]>([]);
  const [estado, setEstado] = useState("");
  const propias = new Set(ofertasPropias.map((o) => o.id));

  const set = (k: keyof typeof VACIA) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    const err: string[] = [];
    const destino = f.destino.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(destino)) err.push("El destino debe ser un código de 3 letras, por ejemplo MAD.");
    if (!f.ciudad.trim()) err.push("Falta la ciudad de destino.");
    if (!f.aerolinea.trim() || !f.fuente.trim()) err.push("Falta la aerolínea o quién vende el boleto.");
    if (!f.salida) err.push("Falta la fecha de salida.");
    if (f.regreso && f.regreso <= f.salida) err.push("El regreso debe ser después de la salida.");
    const precio = Math.round(Number(f.precio) * 100);
    if (!precio || precio <= 0) err.push("Escribe el total por persona con tasas.");
    const anterior = f.precioAnterior ? Math.round(Number(f.precioAnterior) * 100) : null;
    if (anterior !== null && anterior <= precio) err.push("El precio anterior debe ser mayor que el actual, o déjalo vacío.");
    if (!f.venceEn) err.push("Falta la fecha de vencimiento.");
    setErrores(err);
    if (err.length) return;

    const o: Oferta = {
      id: `${f.origen}-${destino}-${f.salida}`.toLowerCase(),
      origen: f.origen, destino, ciudad: f.ciudad.trim(), pais: f.pais.trim(), region: f.region,
      aerolinea: f.aerolinea.trim(), fuente: f.fuente.trim(), salida: f.salida, regreso: f.regreso || null,
      precioCents: precio, precioAnteriorCents: anterior, escalas: Number(f.escalas), equipaje: f.equipaje.trim() || "Por confirmar con el proveedor.",
      revisadoEn: new Date().toISOString(), venceEn: f.venceEn, estado: "borrador", ejemplo: false,
    };
    guardarOferta(o);
    setF(VACIA);
    setEstado(`Guardada como borrador: ${o.origen} → ${o.destino}.`);
  }

  function avanzar(o: Oferta) {
    const s = SIGUIENTE[o.estado];
    if (s) guardarOferta({ ...o, estado: s, revisadoEn: s === "revisada" ? new Date().toISOString() : o.revisadoEn });
  }

  const ordenadas = [...ofertas].sort((a, b) => ["borrador", "revisada", "publicada", "vencida"].indexOf(a.estado) - ["borrador", "revisada", "publicada", "vencida"].indexOf(b.estado));

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 32 }}>
      <div>
        <span className="chip chip-negro">Panel interno</span>
        <h1 className="titulo-seccion" style={{ marginTop: 12 }}>Cargar ofertas</h1>
        <p className="bajada">Cada oferta pasa de borrador a revisada y luego a publicada. Al vencer se retira del listado y se quita el enlace de compra.</p>
      </div>

      <form onSubmit={guardar} noValidate className="caja" style={{ display: "grid", gap: 16 }} aria-labelledby="t-nueva">
        <h2 id="t-nueva" style={{ fontSize: "1.375rem" }}>Nueva oferta</h2>
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <div className="campo"><label htmlFor="o-origen">Origen</label>
            <select id="o-origen" value={f.origen} onChange={set("origen")}>{ORIGENES.map((a) => <option key={a.codigo} value={a.codigo}>{a.codigo} · {a.ciudad}</option>)}</select></div>
          <div className="campo"><label htmlFor="o-destino">Destino (código)</label><input id="o-destino" value={f.destino} onChange={set("destino")} maxLength={3} placeholder="MAD" /></div>
          <div className="campo"><label htmlFor="o-ciudad">Ciudad</label><input id="o-ciudad" value={f.ciudad} onChange={set("ciudad")} placeholder="Madrid" /></div>
          <div className="campo"><label htmlFor="o-pais">País</label><input id="o-pais" value={f.pais} onChange={set("pais")} placeholder="España" /></div>
          <div className="campo"><label htmlFor="o-region">Región</label>
            <select id="o-region" value={f.region} onChange={set("region")}>{REGIONES.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
          <div className="campo"><label htmlFor="o-aero">Aerolínea</label><input id="o-aero" value={f.aerolinea} onChange={set("aerolinea")} /></div>
          <div className="campo"><label htmlFor="o-fuente">Quién lo vende</label><input id="o-fuente" value={f.fuente} onChange={set("fuente")} placeholder="Aerolínea o agencia" /></div>
          <div className="campo"><label htmlFor="o-salida">Salida</label><input id="o-salida" type="date" value={f.salida} onChange={set("salida")} /></div>
          <div className="campo"><label htmlFor="o-regreso">Regreso</label><input id="o-regreso" type="date" value={f.regreso} onChange={set("regreso")} /><span className="ayuda">Vacío = solo ida</span></div>
          <div className="campo"><label htmlFor="o-precio">Total por persona (US$)</label><input id="o-precio" inputMode="decimal" value={f.precio} onChange={set("precio")} placeholder="399" /><span className="ayuda">Con tasas y cargos obligatorios</span></div>
          <div className="campo"><label htmlFor="o-ant">Precio anterior (US$)</label><input id="o-ant" inputMode="decimal" value={f.precioAnterior} onChange={set("precioAnterior")} /><span className="ayuda">Solo con evidencia del mismo itinerario</span></div>
          <div className="campo"><label htmlFor="o-esc">Escalas</label>
            <select id="o-esc" value={f.escalas} onChange={set("escalas")}><option value="0">Directo</option><option value="1">1</option><option value="2">2 o más</option></select></div>
          <div className="campo"><label htmlFor="o-eq">Equipaje</label><input id="o-eq" value={f.equipaje} onChange={set("equipaje")} placeholder="Artículo personal" /></div>
          <div className="campo"><label htmlFor="o-vence">Vence</label><input id="o-vence" type="date" value={f.venceEn} onChange={set("venceEn")} /></div>
        </div>
        {errores.length > 0 && (
          <ul role="alert" style={{ margin: 0, paddingLeft: 20, color: "#9b1c1c", fontWeight: 700 }}>{errores.map((e) => <li key={e}>{e}</li>)}</ul>
        )}
        <button type="submit" className="btn" style={{ justifySelf: "start" }}>Guardar borrador</button>
        <p role="status" style={{ fontWeight: 700 }}>{estado}</p>
      </form>

      <section aria-labelledby="t-lista" style={{ display: "grid", gap: 12 }}>
        <h2 id="t-lista" style={{ fontSize: "1.375rem" }}>Todas las ofertas ({ofertas.length})</h2>
        <div style={{ overflowX: "auto" }} className="caja">
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760, fontSize: ".9375rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid var(--negro)" }}>
                {["Estado", "Ruta", "Fechas", "Precio", "Vende", "Revisada", ""].map((h) => <th key={h} scope="col" style={{ padding: "10px 8px" }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {ordenadas.map((o) => {
                const a = ahorro(o);
                return (
                  <tr key={o.id} style={{ borderBottom: "1px solid var(--linea)" }}>
                    <td style={{ padding: "10px 8px" }}><span className={o.estado === "publicada" ? "chip chip-cian" : o.estado === "vencida" ? "chip chip-negro" : "chip chip-amarillo"}>{o.estado}</span>{o.ejemplo && <span className="chip" style={{ marginLeft: 4 }}>ejemplo</span>}</td>
                    <td style={{ padding: "10px 8px", fontWeight: 700 }}>{o.origen} → {o.destino} <span style={{ fontWeight: 500 }}>{o.ciudad}</span></td>
                    <td style={{ padding: "10px 8px" }}>{rangoFechas(o)}</td>
                    <td style={{ padding: "10px 8px", fontWeight: 700 }}>{dinero(o.precioCents)}{a && <span className="ayuda" style={{ display: "block", fontWeight: 500 }}>−{a.pct}%</span>}</td>
                    <td style={{ padding: "10px 8px" }}>{o.fuente}</td>
                    <td style={{ padding: "10px 8px" }}>{revisado(o.revisadoEn)}</td>
                    <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                      {SIGUIENTE[o.estado] && <button type="button" className="btn btn-sec btn-chico" onClick={() => avanzar(o)}>{ACCION[o.estado]}</button>}
                      {propias.has(o.id) && !o.ejemplo && <button type="button" className="btn-texto" onClick={() => borrarOferta(o.id)}>Borrar</button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <AdminCruceros />
    </div>
  );
}
