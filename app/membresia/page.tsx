"use client";

import Link from "next/link";
import { useState } from "react";
import { IconoCheck } from "@/components/Iconos";
import { PREMIUM } from "@/lib/data";
import { dinero } from "@/lib/format";
import { useStore } from "@/lib/store";

const GRATIS = ["Explorar todas las ofertas publicadas", "Ver el detalle y salir al proveedor", "Guardar favoritos"];
const PREMIUM_INCLUYE = [
  `Hasta ${PREMIUM.alertasActivas} alertas activas a tu medida`,
  "Avisos por correo y dentro de la app",
  "Aeropuerto, destino, mes y presupuesto a tu gusto",
  "Pausa los avisos sin cancelar la membresía",
  "Cancelas desde tu perfil, sin llamadas",
];

const PREGUNTAS = [
  ["¿El precio del vuelo está incluido?", "No. La membresía es para recibir alertas y acceder al club. El boleto se compra y se paga aparte en la web de la aerolínea o agencia."],
  ["¿Las tarifas están garantizadas?", "No. Revisamos cada oferta antes de publicarla y te decimos a qué hora, pero los precios y la disponibilidad cambian. Confirma siempre con el vendedor."],
  ["¿Desde qué aeropuertos?", "San Juan (SJU), Aguadilla (BQN) y Ponce (PSE). Eliges el tuyo en tu perfil."],
  ["¿Cómo cancelo?", "Desde Perfil › Membresía, en un paso. Mantienes el acceso hasta el final del periodo pagado y no habrá otro cobro."],
  ["¿Quién me ayuda con un cambio o reembolso del vuelo?", "El vendedor del boleto. Nosotros respondemos dudas de la membresía."],
];

function proximaFecha() {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toLocaleDateString("es-PR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Puerto_Rico" });
}

export default function Membresia() {
  const { perfil, actualizarPerfil } = useStore();
  const [acepto, setAcepto] = useState(false);
  const [paso, setPaso] = useState<"plan" | "resumen" | "listo">("plan");
  const precio = dinero(PREMIUM.precioCents);

  return (
    <div className="contenedor seccion" style={{ display: "grid", gap: 40 }}>
      <div>
        <h1 className="titulo-seccion">Membresía</h1>
        <p className="bajada">Empieza gratis. Pasa a Premium cuando quieras que te avisemos.</p>
      </div>

      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        <section className="caja" style={{ display: "grid", gap: 16, alignContent: "start" }} aria-labelledby="p-gratis">
          <h2 id="p-gratis" style={{ fontSize: "1.5rem" }}>Gratis</h2>
          <p className="precio">US$0</p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
            {GRATIS.map((t) => <li key={t} style={{ display: "flex", gap: 10 }}><IconoCheck className="" /> {t}</li>)}
          </ul>
          <Link className="btn btn-sec" href="/explorar">Explorar ofertas</Link>
        </section>

        <section className="caja" style={{ display: "grid", gap: 16, alignContent: "start", background: "var(--negro)", color: "var(--marfil)", boxShadow: "0 6px 0 var(--cian)" }} aria-labelledby="p-premium">
          <span className="chip chip-amarillo" style={{ justifySelf: "start" }}>Plan mensual</span>
          <h2 id="p-premium" style={{ fontSize: "1.5rem" }}>Premium</h2>
          <p className="precio" style={{ color: "var(--amarillo)" }}>
            {precio}
            <small style={{ color: "var(--marfil)" }}>al mes · renovación automática</small>
          </p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
            {PREMIUM_INCLUYE.map((t) => <li key={t} style={{ display: "flex", gap: 10 }}><IconoCheck className="" /> {t}</li>)}
          </ul>

          {perfil.premium ? (
            <p style={{ fontWeight: 700 }}>Ya eres Premium. Gestiona tu plan desde <Link href="/perfil">tu perfil</Link>.</p>
          ) : paso === "plan" ? (
            <button type="button" className="btn" onClick={() => setPaso("resumen")}>Hazte Premium</button>
          ) : paso === "resumen" ? (
            <div style={{ display: "grid", gap: 12, background: "var(--marfil)", color: "var(--negro)", borderRadius: 12, padding: 16 }}>
              <p>
                Hoy pagas <strong>{precio}</strong> + impuestos aplicables [POR CONFIRMAR]. Tu próximo cobro será el <strong>{proximaFecha()}</strong>. Puedes cancelar desde tu perfil antes de esa fecha.
              </p>
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} style={{ width: 22, height: 22, marginTop: 2 }} />
                Acepto los términos y la renovación automática mensual.
              </label>
              <button type="button" className="btn" disabled={!acepto} onClick={() => { actualizarPerfil({ premium: true, renovacion: "activa" }); setPaso("listo"); }}>
                Suscribirme por {precio} al mes
              </button>
              <p className="ayuda" style={{ fontSize: ".8125rem" }}>
                Prueba: no se cobra nada. En V2 este botón abre el pago seguro de Stripe.
              </p>
              <button type="button" className="btn-texto" onClick={() => setPaso("plan")}>Volver sin pagar</button>
            </div>
          ) : (
            <p role="status" style={{ fontWeight: 700, color: "var(--amarillo)" }}>¡Bienvenido al club! Ya puedes activar tus alertas.</p>
          )}
        </section>
      </div>

      <section id="preguntas" aria-labelledby="t-preguntas" style={{ display: "grid", gap: 16, maxWidth: 800 }}>
        <h2 id="t-preguntas" className="titulo-seccion">Preguntas frecuentes</h2>
        {PREGUNTAS.map(([p, r]) => (
          <details key={p} className="caja" style={{ padding: "16px 20px" }}>
            <summary style={{ fontWeight: 700, cursor: "pointer", minHeight: 28 }}>{p}</summary>
            <p style={{ marginTop: 12 }}>{r}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
