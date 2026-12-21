import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { Oferta, Region } from "@/lib/data";

// Ofertas publicadas desde Supabase. Si aún no está configurado, la web usa los datos de ejemplo.
export const dynamic = "force-dynamic"; // lee las variables de Vercel al momento, no al compilar
export const revalidate = 0;
// Sin caché en Vercel ni en el navegador: cada visita trae lo último que guardó el robot.
const SIN_CACHE = { "Cache-Control": "no-store, max-age=0" };

type Fila = {
  id: string; origen: string; destino: string; salida: string; regreso: string | null; precio_cents: number;
  precio_anterior_cents: number | null; aerolinea: string; escalas: number; equipaje: string; vendedor: string;
  enlace: string | null; estado: Oferta["estado"]; revisado_en: string; vence_en: string;
  destinos: { ciudad: string; pais: string; region: string } | null;
};

// Acepta la URL completa o solo el ID del proyecto.
function normalizarUrl(valor: string): string {
  const v = valor.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(v)) return v.replace(/\/(rest|auth)\/v1.*$/i, "");
  if (/^[a-z0-9]{10,40}$/i.test(v)) return `https://${v.toLowerCase()}.supabase.co`;
  return v;
}

export async function GET() {
  try {
    return await leer();
  } catch (e) {
    return NextResponse.json({ fuente: "error", detalle: (e as Error).message, ofertas: [] }, { status: 502 });
  }
}

async function leer() {
  // Acepta los nombres que pone la integración de Supabase en Vercel y los nuestros. Solo llaves públicas.
  const e = process.env;
  const url = e.NEXT_PUBLIC_SUPABASE_URL || e.SUPABASE_URL;
  const key = e.NEXT_PUBLIC_SUPABASE_ANON_KEY || e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || e.SUPABASE_ANON_KEY || e.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ fuente: "demo", ofertas: [] });

  const db = createClient(normalizarUrl(url), key.trim(), { auth: { persistSession: false }, global: { fetch: (u, i) => fetch(u, { ...i, cache: "no-store" }) } });
  const { data, error } = await db
    .from("ofertas")
    .select("id,origen,destino,salida,regreso,precio_cents,precio_anterior_cents,aerolinea,escalas,equipaje,vendedor,enlace,estado,revisado_en,vence_en,destinos(ciudad,pais,region)")
    .in("estado", ["publicada", "vencida"])
    .order("precio_cents")
    .limit(1000);
  if (error) return NextResponse.json({ fuente: "error", detalle: error.message, ofertas: [] }, { status: 502 });

  const ofertas: Oferta[] = (data as unknown as Fila[]).map((f) => ({
    id: f.id, origen: f.origen, destino: f.destino,
    ciudad: f.destinos?.ciudad ?? f.destino, pais: f.destinos?.pais ?? "", region: (f.destinos?.region ?? "Otros") as Region,
    aerolinea: f.aerolinea, salida: f.salida, regreso: f.regreso, precioCents: f.precio_cents,
    precioAnteriorCents: f.precio_anterior_cents, escalas: f.escalas, equipaje: f.equipaje, fuente: f.vendedor,
    revisadoEn: f.revisado_en, venceEn: f.vence_en, estado: f.estado, ejemplo: false, enlace: f.enlace,
  }));
  return NextResponse.json({ fuente: "supabase", ofertas }, { headers: SIN_CACHE });
}
