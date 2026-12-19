"use client";

import Link from "next/link";
import { useState } from "react";
import { ORIGENES, PREMIUM } from "@/lib/data";
import { dinero } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function Perfil() {
  const { perfil, actualizarPerfil, alertas, reiniciar } = useStore();
  const [confirmarCancelar, setConfirmarCancelar] = useState(false);
  const [estado, setEstado] = useState("");

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 24, maxWidth: 800 }}>
      <h1 className="titulo-seccion">Mi cuenta</h1>

      <section className="caja" style={{ display: "grid", gap: 16 }} aria-labelledby="t-pref">
        <h2 id="t-pref" style={{ fontSize: "1.375rem" }}>Preferencias de viaje</h2>
        <div className="campo">
          <label htmlFor="p-origen">Mi aeropuerto</label>
          <select id="p-origen" value={perfil.origen} onChange={(e) => { actualizarPerfil({ origen: e.target.value }); setEstado("Aeropuerto guardado."); }}>
            {ORIGENES.map((a) => <option key={a.codigo} value={a.codigo}>{a.ciudad} ({a.codigo})</option>)}
          </select>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 8 }}>
          <legend className="etiqueta" style={{ fontWeight: 700, fontSize: ".875rem", marginBottom: 6 }}>Frecuencia de avisos</legend>
          {([["inmediata", "En cuanto aparezca una oferta"], ["diaria", "Un resumen al día"]] as const).map(([v, t]) => (
            <label key={v} style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}>
              <input type="radio" name="frecuencia" checked={perfil.frecuencia === v} onChange={() => { actualizarPerfil({ frecuencia: v }); setEstado("Frecuencia guardada."); }} style={{ width: 20, height: 20 }} />
              {t}
            </label>
          ))}
        </fieldset>
        <p role="status" className="ayuda">{estado}</p>
      </section>

      <section className="caja" style={{ display: "grid", gap: 16 }} aria-labelledby="t-mem">
        <h2 id="t-mem" style={{ fontSize: "1.375rem" }}>Membresía</h2>
        {perfil.premium ? (
          <>
            <p>
              <strong>Premium</strong> · {dinero(PREMIUM.precioCents)} al mes ·{" "}
              {perfil.renovacion === "activa" ? "se renueva automáticamente" : "renovación cancelada, tienes acceso hasta el final del periodo pagado"}
            </p>
            <p className="ayuda">{alertas.filter((a) => a.activa).length} de {PREMIUM.alertasActivas} alertas activas.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <button type="button" className="btn btn-sec btn-chico" disabled title="Disponible con Stripe en V2">Cambiar tarjeta</button>
              <button type="button" className="btn btn-sec btn-chico" disabled title="Disponible con Stripe en V2">Ver recibos</button>
              {perfil.renovacion === "activa" ? (
                <button type="button" className="btn-texto" onClick={() => setConfirmarCancelar(true)}>Cancelar renovación</button>
              ) : (
                <button type="button" className="btn btn-chico" onClick={() => actualizarPerfil({ renovacion: "activa" })}>Reactivar renovación</button>
              )}
            </div>
            {confirmarCancelar && (
              <div className="caja" style={{ background: "var(--amarillo)", display: "grid", gap: 12 }} role="region" aria-label="Confirmar cancelación">
                <p style={{ fontWeight: 700 }}>¿Cancelar la renovación? Mantienes el acceso hasta el final del periodo pagado y no habrá otro cobro.</p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-oscuro" onClick={() => { actualizarPerfil({ renovacion: "cancelada" }); setConfirmarCancelar(false); setEstado("Cancelaste la renovación. No habrá otro cobro."); }}>Sí, cancelar</button>
                  <button type="button" className="btn btn-sec" onClick={() => setConfirmarCancelar(false)}>Seguir en el club</button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
            <p>Plan gratis.</p>
            <Link className="btn" href="/membresia">Hazte Premium</Link>
          </div>
        )}
      </section>

      <section className="caja" style={{ display: "grid", gap: 12 }} aria-labelledby="t-demo">
        <h2 id="t-demo" style={{ fontSize: "1.125rem" }}>Datos de prueba</h2>
        <p className="ayuda">Todo lo de esta versión se guarda solo en este navegador.</p>
        <button type="button" className="btn btn-sec btn-chico" style={{ justifySelf: "start" }} onClick={() => { reiniciar(); setEstado("Datos de prueba borrados."); }}>
          Borrar mis datos de prueba
        </button>
      </section>
    </div>
  );
}
