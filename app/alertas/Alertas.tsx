"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Pase } from "@/components/Pase";
import { MESES_BUSQUEDA } from "@/components/Buscador";
import { ORIGENES, PREMIUM, REGIONES, type Region } from "@/lib/data";
import { dinero, nombreMes } from "@/lib/format";
import { coincide, useStore, type Alerta } from "@/lib/store";

export function Alertas() {
  const { alertas, perfil, publicadas, crearAlerta, alternarAlerta, borrarAlerta, listo } = useStore();
  const sp = useSearchParams();

  const [origen, setOrigen] = useState(sp.get("origen") ?? perfil.origen);
  const [region, setRegion] = useState<Alerta["region"]>((sp.get("region") as Region) || "Cualquier lugar");
  const [mes, setMes] = useState(sp.get("mes") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");
  const [error, setError] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [estado, setEstado] = useState("");

  const activas = alertas.filter((a) => a.activa).length;
  const [pestana, setPestana] = useState<"activas" | "pausa">("activas");
  const visibles = alertas.filter((a) => (pestana === "activas" ? a.activa : !a.activa));
  const limite = activas >= PREMIUM.alertasActivas;

  function revisar(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(max);
    if (!max || !Number.isFinite(n) || n < 20) {
      setError("Escribe un presupuesto por persona en dólares, por ejemplo 300.");
      return;
    }
    setError("");
    setConfirmando(true);
  }

  function activar() {
    crearAlerta({ origen, region, mes: mes ? Number(mes) : null, presupuestoCents: Math.round(Number(max) * 100) });
    setConfirmando(false);
    setEstado("Alerta activada. Te avisaremos cuando aparezca una tarifa que cumpla.");
  }

  const resumen = `${ORIGENES.find((a) => a.codigo === origen)?.ciudad} (${origen}) a ${region === "Cualquier lugar" ? "cualquier lugar" : region}, ${mes ? `en ${nombreMes(Number(mes))}` : "cualquier mes"}, por menos de ${max ? dinero(Number(max) * 100) : "—"} por persona ida y vuelta`;

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 32 }}>
      <div>
        <h1 className="titulo-seccion">Mis alertas</h1>
        <p className="bajada">
          Dinos desde dónde sales y cuánto quieres pagar. Te avisamos una vez por oferta que cumpla, por correo y aquí.
        </p>
      </div>

      {!perfil.premium && (
        <div className="caja" style={{ background: "var(--amarillo)", display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ fontWeight: 700, maxWidth: 560 }}>
            Las alertas son parte de Premium ({dinero(PREMIUM.precioCents)} al mes). En esta versión de prueba puedes crearlas igual para ver cómo funcionan.
          </p>
          <Link className="btn btn-sec" href="/membresia">Ver Premium</Link>
        </div>
      )}

      <section aria-labelledby="nueva" className="caja" style={{ display: "grid", gap: 16 }}>
        <h2 id="nueva" style={{ fontSize: "1.5rem" }}>Nueva alerta</h2>
        <form onSubmit={revisar} noValidate style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", alignItems: "start" }}>
          <div className="campo">
            <label htmlFor="a-origen">Sales desde</label>
            <select id="a-origen" value={origen} onChange={(e) => { setOrigen(e.target.value); setConfirmando(false); }}>
              {ORIGENES.map((a) => <option key={a.codigo} value={a.codigo}>{a.ciudad} ({a.codigo})</option>)}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="a-region">Destino</label>
            <select id="a-region" value={region} onChange={(e) => { setRegion(e.target.value as Alerta["region"]); setConfirmando(false); }}>
              <option value="Cualquier lugar">Cualquier lugar</option>
              {REGIONES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="a-mes">Mes de salida</label>
            <select id="a-mes" value={mes} onChange={(e) => { setMes(e.target.value); setConfirmando(false); }}>
              <option value="">Cualquier mes</option>
              {MESES_BUSQUEDA.map((m) => <option key={m} value={m}>{nombreMes(m)}</option>)}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="a-max">Menos de (US$ por persona)</label>
            <input id="a-max" inputMode="numeric" value={max} onChange={(e) => { setMax(e.target.value.replace(/[^0-9]/g, "")); setConfirmando(false); }} aria-invalid={!!error} aria-describedby="a-max-ayuda a-max-error" placeholder="300" />
            <span id="a-max-ayuda" className="ayuda">Ida y vuelta, tasas incluidas. Una tarifa igual al límite no avisa.</span>
            {error && <span id="a-max-error" className="error">{error}</span>}
          </div>
          <button type="submit" className="btn" disabled={limite} style={{ alignSelf: "end" }}>
            Revisar alerta
          </button>
        </form>
        {limite && <p className="ayuda">Llegaste al máximo de {PREMIUM.alertasActivas} alertas activas. Pausa una para crear otra.</p>}

        {confirmando && (
          <div className="caja" style={{ background: "var(--cian-claro)", display: "grid", gap: 12, boxShadow: "none" }} role="region" aria-label="Confirmar alerta">
            <p style={{ fontWeight: 700 }}>Te avisaremos de vuelos de {resumen}.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <button type="button" className="btn" onClick={activar}>Activar alerta</button>
              <button type="button" className="btn btn-sec" onClick={() => setConfirmando(false)}>Cambiar</button>
            </div>
          </div>
        )}
        <p role="status" style={{ fontWeight: 700 }}>{estado}</p>
      </section>

      <section aria-labelledby="activas" style={{ display: "grid", gap: 16 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
          <h2 id="activas" style={{ fontSize: "1.5rem" }}>Tus alertas</h2>
          <div className="pestanas" role="tablist" aria-label="Filtrar alertas">
            <button type="button" role="tab" aria-selected={pestana === "activas"} onClick={() => setPestana("activas")}>Activas<small>{activas}</small></button>
            <button type="button" role="tab" aria-selected={pestana === "pausa"} onClick={() => setPestana("pausa")}>En pausa<small>{alertas.length - activas}</small></button>
          </div>
        </div>
        {listo && visibles.length === 0 && <p className="bajada">{pestana === "activas" ? "No tienes alertas activas." : "No tienes alertas en pausa."}</p>}
        {visibles.map((a) => {
          const hits = publicadas.filter((o) => coincide(a, o));
          return (
            <article key={a.id} className="caja" style={{ display: "grid", gap: 16, opacity: a.activa ? 1 : 0.7 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontWeight: 900, fontSize: "1.125rem" }}>
                    {a.origen} → {a.region} · menos de {dinero(a.presupuestoCents)}
                  </p>
                  <p className="ayuda" style={{ color: "var(--gris)" }}>
                    {a.mes ? nombreMes(a.mes) : "Cualquier mes"} · {a.activa ? "Activa · se revisa cada 6 horas" : "En pausa"}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="btn btn-sec btn-chico" onClick={() => alternarAlerta(a.id)}>
                    {a.activa ? "Pausar" : "Reanudar"}
                  </button>
                  <button type="button" className="btn-texto" onClick={() => borrarAlerta(a.id)}>Eliminar</button>
                </div>
              </div>
              {a.activa && (hits.length ? (
                <>
                  <p style={{ fontWeight: 700 }}>
                    {hits.length === 1 ? "1 oferta cumple ahora" : `${hits.length} ofertas cumplen ahora`}
                  </p>
                  <div className="rejilla">{hits.slice(0, 3).map((o) => <Pase key={o.id} o={o} />)}</div>
                </>
              ) : (
                <p className="ayuda">Aún estamos buscando. Ninguna oferta publicada cumple por ahora.</p>
              ))}
            </article>
          );
        })}
      </section>
    </div>
  );
}
