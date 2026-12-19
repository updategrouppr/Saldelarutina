import { Suspense } from "react";
import { Explorar } from "./Explorar";

export const metadata = { title: "Explorar ofertas" };

export default function Pagina() {
  return (
    <Suspense fallback={<div className="contenedor seccion">Cargando ofertas…</div>}>
      <Explorar />
    </Suspense>
  );
}
