"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TarjetaCrucero } from "@/components/Crucero";
import { mesDe, nombreMes } from "@/lib/format";
import { useStore } from "@/lib/store";

const DURACIONES = [
  { v: "corto", t: "3 a 5 noches", ok: (n: number) => n <= 5 },
  { v: "semana", t: "6 a 8 noches", ok: (n: number) => n >= 6 && n <= 8 },
  { v: "largo", t: "9 o más", ok: (n: number) => n >= 9 },
];

export function Cruceros() {
  const { crucerosPublicados } = useStore();
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();

  const naviera = sp.get("naviera") ?? "";
  const mes = Number(sp.get("mes") ?? 0);
  const duracion = sp.get("noches") ?? "";
  const orden = sp.get("orden") ?? "fecha";

  function poner(clave: string, valor: string) {
    const q = new URLSearchParams(sp.toString());
    if (valor) q.set(clave, valor);
    else q.delete(clave);
    router.replace(q.toString() ? `${path}?${q}` : path, { scroll: false });
  }

  const navieras = [...new Set(crucerosPublicados.map((c) => c.naviera))].sort();
  const meses = [...new Set(crucerosPublicados.map((c) => mesDe(c.salida)))].sort((a, b) => a - b);
  const d = DURACIONES.find((x) => x.v === duracion);

  let lista = crucerosPublicados.filter((c) => (!naviera || c.naviera === naviera) && (!mes || mesDe(c.salida) === mes) && (!d || d.ok(c.noches)));
  if (orden === "precio") lista = [...lista].sort((a, b) => a.precioCents - b.precioCents);

  return (
    <>
      <section className="oscura">
        <div className="contenedor" style={{ paddingBlock: "32px 24px", display: "grid", gap: 8 }}>
          <h1 className="titulo-seccion">Cruceros desde Puerto Rico</h1>
          <p className="bajada">Salidas desde San Juan escogidas por el equipo · precio desde, por persona · se reserva en Expedia.</p>
        </div>
      </section>
      <div className="contenedor" style={{ display: "grid", gap: 16, paddingBlock: "24px 48px" }}>
        <form aria-label="Filtros" onSubmit={(e) => e.preventDefault()} className="filtros">
          <div className="filtro">
            <label htmlFor="c-naviera">Naviera</label>
            <select id="c-naviera" value={naviera} onChange={(e) => poner("naviera", e.target.value)}>
              <option value="">Todas</option>
              {navieras.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="filtro">
            <label htmlFor="c-mes">Mes</label>
            <select id="c-mes" value={mes || ""} onChange={(e) => poner("mes", e.target.value)}>
              <option value="">Cualquiera</option>
              {meses.map((m) => <option key={m} value={m}>{nombreMes(m)}</option>)}
            </select>
          </div>
          <div className="filtro">
            <label htmlFor="c-noches">Duración</label>
            <select id="c-noches" value={duracion} onChange={(e) => poner("noches", e.target.value)}>
              <option value="">Cualquiera</option>
              {DURACIONES.map((x) => <option key={x.v} value={x.v}>{x.t}</option>)}
            </select>
          </div>
          <div className="filtro">
            <label htmlFor="c-orden">Orden</label>
            <select id="c-orden" value={orden} onChange={(e) => poner("orden", e.target.value === "fecha" ? "" : e.target.value)}>
              <option value="fecha">Más pronto</option>
              <option value="precio">Más barato</option>
            </select>
          </div>
        </form>

        <p role="status" style={{ fontWeight: 700 }}>{lista.length === 1 ? "1 crucero" : `${lista.length} cruceros`}</p>

        {lista.length ? (
          <div className="rejilla">{lista.map((c) => <TarjetaCrucero key={c.id} c={c} />)}</div>
        ) : (
          <div className="vacio">
            <h2 style={{ fontSize: "1.5rem" }}>Sin coincidencias</h2>
            <p>No hay cruceros publicados con esos filtros.</p>
            <button type="button" className="btn btn-sec" onClick={() => router.replace(path)}>Quitar filtros</button>
          </div>
        )}
      </div>
    </>
  );
}
