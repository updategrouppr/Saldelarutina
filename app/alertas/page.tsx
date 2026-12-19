import { Suspense } from "react";
import { Alertas } from "./Alertas";

export const metadata = { title: "Mis alertas" };

export default function Pagina() {
  return (
    <Suspense fallback={<div className="contenedor seccion">Cargando…</div>}>
      <Alertas />
    </Suspense>
  );
}
