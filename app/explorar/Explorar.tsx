"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pase } from "@/components/Pase";
import { MESES_BUSQUEDA } from "@/components/Buscador";
import { ORIGENES, REGIONES } from "@/lib/data";
import { mesDe, nombreMes } from "@/lib/format";
import { useStore } from "@/lib/store";

const PRESUPUESTOS = [150, 250, 400, 600];

export function Explorar() {
  const { publicadas, perfil } = useStore();
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();

  const origen = sp.get("origen") ?? perfil.origen;
  const region = sp.get("region") ?? "";
  const mes = Number(sp.get("mes") ?? 0);
  const max = Number(sp.get("max") ?? 0);
  const directo = sp.get("directo") === "1";
  const orden = sp.get("orden") ?? "precio";

  // Los filtros viven en la URL: se pueden compartir y se conservan al volver.
  function poner(clave: string, valor: string) {
    const q = new URLSearchParams(sp.toString());
    if (valor) q.set(clave, valor);
    else q.delete(clave);
    if (clave !== "origen" && !q.get("origen")) q.set("origen", origen);
    router.replace(`${path}?${q.toString()}`, { scroll: false });
  }

  let lista = publicadas.filter(
    (o) =>
      o.origen === origen &&
      (!region || o.region === region) &&
      (!mes || mesDe(o.salida) === mes) &&
      (!max || o.precioCents <= max * 100) &&
      (!directo || o.escalas === 0),
  );
  if (orden === "fecha") lista = [...lista].sort((a, b) => a.salida.localeCompare(b.salida));

  const ciudad = ORIGENES.find((a) => a.codigo === origen)?.ciudad ?? origen;

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 24 }}>
      <div>
        <h1 className="titulo-seccion">Ofertas desde {ciudad}</h1>
        <p className="bajada">
          Tarifas revisadas por el equipo. Ida y vuelta, 1 adulto, económica, precio por persona con tasas.
        </p>
      </div>

      <form className="caja" aria-label="Filtros" onSubmit={(e) => e.preventDefault()} style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", alignItems: "end" }}>
        <div className="campo">
          <label htmlFor="f-origen">Sales desde</label>
          <select id="f-origen" value={origen} onChange={(e) => poner("origen", e.target.value)}>
            {ORIGENES.map((a) => (
              <option key={a.codigo} value={a.codigo}>{a.ciudad} ({a.codigo})</option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="f-region">Destino</label>
          <select id="f-region" value={region} onChange={(e) => poner("region", e.target.value)}>
            <option value="">Cualquier lugar</option>
            {REGIONES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="f-mes">Mes de salida</label>
          <select id="f-mes" value={mes || ""} onChange={(e) => poner("mes", e.target.value)}>
            <option value="">Cualquier mes</option>
            {MESES_BUSQUEDA.map((m) => <option key={m} value={m}>{nombreMes(m)}</option>)}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="f-max">Presupuesto por persona</label>
          <select id="f-max" value={max || ""} onChange={(e) => poner("max", e.target.value)}>
            <option value="">Sin límite</option>
            {PRESUPUESTOS.map((p) => <option key={p} value={p}>Hasta US${p}</option>)}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="f-orden">Ordenar por</label>
          <select id="f-orden" value={orden} onChange={(e) => poner("orden", e.target.value === "precio" ? "" : e.target.value)}>
            <option value="precio">Precio más bajo</option>
            <option value="fecha">Fecha más cercana</option>
          </select>
        </div>
        <label style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 48, fontWeight: 700 }}>
          <input type="checkbox" checked={directo} onChange={(e) => poner("directo", e.target.checked ? "1" : "")} style={{ width: 22, height: 22 }} />
          Solo vuelos directos
        </label>
      </form>

      <p role="status" style={{ fontWeight: 700 }}>
        {lista.length === 1 ? "1 oferta" : `${lista.length} ofertas`}
      </p>

      {lista.length ? (
        <div className="rejilla">
          {lista.map((o) => <Pase key={o.id} o={o} />)}
        </div>
      ) : (
        <div className="vacio">
          <h2 style={{ fontSize: "1.5rem" }}>Sin coincidencias</h2>
          <p>No hay ofertas publicadas con esos filtros. Prueba ampliar fechas o presupuesto, o deja que te avisemos.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            {(mes || max) ? (
              <button type="button" className="btn btn-sec" onClick={() => router.replace(`${path}?origen=${origen}${region ? `&region=${encodeURIComponent(region)}` : ""}`)}>
                Quitar mes y presupuesto
              </button>
            ) : null}
            <Link className="btn" href={`/alertas?origen=${origen}${region ? `&region=${encodeURIComponent(region)}` : ""}${mes ? `&mes=${mes}` : ""}${max ? `&max=${max}` : ""}`}>
              Avísame si aparece
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
