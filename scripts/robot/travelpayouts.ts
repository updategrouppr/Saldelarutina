// Cliente mínimo de la API de datos de Aviasales (Travelpayouts).
// Docs: https://support.travelpayouts.com/hc/en-us/articles/203956163
// Los precios vienen de una caché de búsquedas de usuarios (2 a 7 días): no son en tiempo real.

const BASE = "https://api.travelpayouts.com";

export type TarifaTP = {
  origin: string;
  destination: string;
  origin_airport?: string;
  destination_airport?: string;
  price: number; // en la moneda pedida (USD), unidades enteras
  airline: string;
  flight_number?: string;
  departure_at: string; // ISO con zona
  return_at?: string;
  transfers: number;
  return_transfers?: number;
  duration?: number;
  link?: string; // ruta relativa en aviasales.com
};

export type CiudadTP = { code: string; name: string | null; country_code: string; name_translations?: Record<string, string> };
export type PaisTP = { code: string; name: string | null; name_translations?: Record<string, string> };

type Opciones = { token: string; fetcher?: typeof fetch };

async function pedir<T>(ruta: string, params: Record<string, string>, { token, fetcher = fetch }: Opciones): Promise<T> {
  const url = new URL(ruta, BASE);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const intentos = 3;
  for (let i = 0; i < intentos; i++) {
    const r = await fetcher(url, { headers: { "X-Access-Token": token, "Accept-Encoding": "gzip, deflate" } });
    if (r.ok) return (await r.json()) as T;
    // Reintento con espera creciente ante límites o fallos del proveedor.
    if (r.status === 429 || r.status >= 500) {
      await new Promise((res) => setTimeout(res, 1000 * 2 ** i));
      continue;
    }
    throw new Error(`Travelpayouts ${r.status} en ${url.pathname}`);
  }
  throw new Error(`Travelpayouts no responde en ${url.pathname}`);
}

/** Tarifas ida y vuelta más baratas desde un origen a cualquier destino para un mes (YYYY-MM). */
export async function tarifasDesde(origen: string, mes: string, op: Opciones): Promise<TarifaTP[]> {
  const r = await pedir<{ success: boolean; data: TarifaTP[] }>(
    "/aviasales/v3/prices_for_dates",
    { origin: origen, departure_at: mes, one_way: "false", unique: "false", sorting: "price", currency: "usd", limit: "1000", page: "1" },
    op,
  );
  if (!r.success) throw new Error("Travelpayouts respondió sin éxito");
  return r.data ?? [];
}

export async function ciudades(op: Opciones): Promise<CiudadTP[]> {
  return pedir<CiudadTP[]>("/data/es/cities.json", {}, op);
}

export async function paises(op: Opciones): Promise<PaisTP[]> {
  return pedir<PaisTP[]>("/data/es/countries.json", {}, op);
}

/**
 * Enlace de afiliado a Aviasales. Se añade el marker del socio al enlace que devuelve la API.
 * VALIDAR con el formulario de enlaces de Travelpayouts antes de lanzar.
 */
export function enlaceAfiliado(link: string | undefined, marker: string): string | null {
  if (!link) return null;
  const url = new URL(link, "https://www.aviasales.com");
  if (marker) url.searchParams.set("marker", marker);
  url.searchParams.set("currency", "usd");
  return url.toString();
}
