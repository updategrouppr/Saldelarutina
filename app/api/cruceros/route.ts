import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { Crucero } from "@/lib/cruceros";

// Cruceros publicados desde Supabase (tabla "cruceros"). Sin configurar: la web usa los ejemplos.
export const dynamic = "force-dynamic";
export const revalidate = 0;
// Sin caché en Vercel ni en el navegador: cada visita trae lo último que guardó el robot.
const SIN_CACHE = { "Cache-Control": "no-store, max-age=0" };

type Fila = {
  id: string; naviera: string; barco: string; puerto: string; destino: string; escalas: string[] | null; salida: string;
  noches: number; precio_cents: number; precio_anterior_cents: number | null; cabina: string; incluye: string;
  enlace: string | null; revisado_en: string; vence_en: string; estado: Crucero["estado"];
};

function normalizarUrl(valor: string): string {
  const v = valor.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(v)) return v.replace(/\/(rest|auth)\/v1.*$/i, "");
  if (/^[a-z0-9]{10,40}$/i.test(v)) return `https://${v.toLowerCase()}.supabase.co`;
  return v;
}

export async function GET() {
  const e = process.env;
  const url = e.NEXT_PUBLIC_SUPABASE_URL || e.SUPABASE_URL;
  const key = e.NEXT_PUBLIC_SUPABASE_ANON_KEY || e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || e.SUPABASE_ANON_KEY || e.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ fuente: "demo", cruceros: [] });
  try {
    const db = createClient(normalizarUrl(url), key.trim(), { auth: { persistSession: false }, global: { fetch: (u, i) => fetch(u, { ...i, cache: "no-store" }) } });
    const { data, error } = await db.from("cruceros").select("*").in("estado", ["publicado", "vencido"]).order("salida").limit(500);
    // Si la tabla aún no existe, se siguen viendo los ejemplos.
    if (error) return NextResponse.json({ fuente: "demo", detalle: error.message, cruceros: [] });
    const cruceros: Crucero[] = (data as Fila[]).map((f) => ({
      id: f.id, naviera: f.naviera, barco: f.barco, puerto: f.puerto, destino: f.destino, escalas: f.escalas ?? [],
      salida: f.salida, noches: f.noches, precioCents: f.precio_cents, precioAnteriorCents: f.precio_anterior_cents,
      cabina: f.cabina, incluye: f.incluye, enlace: f.enlace, revisadoEn: f.revisado_en, venceEn: f.vence_en,
      estado: f.vence_en < new Date().toISOString().slice(0, 10) ? "vencido" : f.estado, ejemplo: false,
    }));
    return NextResponse.json({ fuente: "supabase", cruceros }, { headers: SIN_CACHE });
  } catch (err) {
    return NextResponse.json({ fuente: "demo", detalle: (err as Error).message, cruceros: [] });
  }
}
