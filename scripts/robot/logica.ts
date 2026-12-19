// Reglas del robot, sin red ni base de datos, para poder probarlas.
// Criterios tomados de la guía de desarrollo (págs. 5 y 7).

import type { TarifaTP } from "./travelpayouts";

export type Itinerario = {
  origen: string;
  destino: string;
  salida: string; // YYYY-MM-DD
  regreso: string | null;
  precioCents: number;
  aerolinea: string;
  escalas: number;
  link?: string;
  encontradoEn: string | null;
};

export const NOCHES_MIN = 2;
export const NOCHES_MAX = 21;
export const DIAS_ADELANTE_MAX = 180;

export function idOferta(i: Pick<Itinerario, "origen" | "destino" | "salida" | "regreso">) {
  return [i.origen, i.destino, i.salida, i.regreso ?? "ida"].join("-").toLowerCase();
}

function soloFecha(iso: string) {
  return iso.slice(0, 10);
}

export function noches(salida: string, regreso: string | null) {
  if (!regreso) return null;
  return Math.round((Date.parse(regreso) - Date.parse(salida)) / 86400000);
}

/** Convierte una tarifa de la API en itinerario y descarta las que no sirven. */
export function normalizar(t: TarifaTP, hoy: Date): Itinerario | null {
  if (!t.price || t.price <= 0 || !t.departure_at || !t.return_at) return null;
  const salida = soloFecha(t.departure_at);
  const regreso = soloFecha(t.return_at);
  const n = noches(salida, regreso)!;
  if (n < NOCHES_MIN || n > NOCHES_MAX) return null;
  const dias = (Date.parse(salida) - hoy.getTime()) / 86400000;
  if (dias < 1 || dias > DIAS_ADELANTE_MAX) return null;
  return {
    origen: t.origin.toUpperCase(),
    destino: t.destination.toUpperCase(),
    salida,
    regreso,
    precioCents: Math.round(t.price * 100),
    aerolinea: t.airline ?? "",
    escalas: Math.max(t.transfers ?? 0, t.return_transfers ?? 0),
    link: t.link,
    encontradoEn: null,
  };
}

/** La tarifa más barata por origen, destino y mes de salida. */
export function mejoresPorDestino(its: Itinerario[]): Itinerario[] {
  const mejor = new Map<string, Itinerario>();
  for (const i of its) {
    const k = `${i.origen}-${i.destino}-${i.salida.slice(0, 7)}`;
    const m = mejor.get(k);
    if (!m || i.precioCents < m.precioCents) mejor.set(k, i);
  }
  return [...mejor.values()];
}

export function mediana(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

/**
 * "Precio bajo": al menos 15 % por debajo de la mediana de mínimos diarios de los
 * 30 días previos, con 10 días observados o más.
 * "Bajó": hay una observación previa comparable más alta (el último precio visto).
 */
export function evaluarPrecio(precioCents: number, minimosDiarios: number[], ultimoPrevio: number | null) {
  const dias = minimosDiarios.length;
  const ref = dias >= 10 ? mediana(minimosDiarios) : null;
  const precioBajo = ref !== null && precioCents <= Math.floor(ref * 0.85);
  const pctBajoMediana = ref ? Math.round(((ref - precioCents) / ref) * 100) : null;
  const bajo = ultimoPrevio !== null && ultimoPrevio > precioCents ? ultimoPrevio : null;
  return { referenciaCents: ref, diasObservados: dias, precioBajo, pctBajoMediana, precioAnteriorCents: bajo };
}

// ---------- Alertas ----------

export type AlertaBD = {
  id: string;
  usuario_id: string;
  origen: string;
  region: string;
  mes: number | null;
  presupuesto_cents: number;
  activa: boolean;
};

export type OfertaParaAviso = {
  id: string;
  origen: string;
  destino: string;
  salida: string;
  regreso: string | null;
  precio_cents: number;
  region: string;
  estado: string;
};

/** "Menos de" es estricto: una tarifa igual al límite no avisa. */
export function coincide(a: AlertaBD, o: OfertaParaAviso): boolean {
  if (!a.activa || o.estado !== "publicada") return false;
  if (a.origen !== o.origen) return false;
  if (a.region !== "Cualquier lugar" && a.region !== o.region) return false;
  if (a.mes && Number(o.salida.slice(5, 7)) !== a.mes) return false;
  return o.precio_cents < a.presupuesto_cents;
}

export function claveAviso(alertaId: string, o: Pick<OfertaParaAviso, "id" | "precio_cents">, canal = "correo") {
  return `${alertaId}:${o.id}:${o.precio_cents}:${canal}`;
}

export type AvisoPrevio = { alerta_id: string; precio_cents: number; enviado_en: string; clave: string };

/**
 * Un aviso por alerta cada 24 horas, salvo que el precio baje otro 10 % frente al último avisado.
 * Nunca repite la misma clave (alerta + itinerario + precio + canal).
 */
export function debeAvisar(a: AlertaBD, o: OfertaParaAviso, previos: AvisoPrevio[], ahora: Date): boolean {
  const clave = claveAviso(a.id, o);
  const mios = previos.filter((p) => p.alerta_id === a.id);
  if (mios.some((p) => p.clave === clave)) return false;
  const ultimo = mios.sort((x, y) => y.enviado_en.localeCompare(x.enviado_en))[0];
  if (!ultimo) return true;
  const horas = (ahora.getTime() - Date.parse(ultimo.enviado_en)) / 3600000;
  if (horas >= 24) return true;
  return o.precio_cents <= Math.floor(ultimo.precio_cents * 0.9);
}
