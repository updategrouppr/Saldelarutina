import { Suspense } from "react";
import { Cruceros } from "./Cruceros";

export const metadata = { title: "Cruceros desde Puerto Rico" };

export default function Pagina() {
  return (
    <Suspense fallback={<div className="contenedor seccion">Cargando cruceros…</div>}>
      <Cruceros />
    </Suspense>
  );
}
