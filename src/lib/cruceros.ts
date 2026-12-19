// Cruceros curados por el equipo. No hay API de precios de cruceros:
// cada crucero se carga a mano (panel /admin o tabla "cruceros" en Supabase)
// con su enlace de afiliado de Expedia. Sin enlace propio, el botón abre la búsqueda de Expedia
// con el puerto, la naviera y la fecha de ese crucero.

export type EstadoCrucero = "borrador" | "publicado" | "vencido";

export type Crucero = {
  id: string;
  naviera: string;            // Royal Caribbean
  barco: string;              // Freedom of the Seas
  puerto: string;             // San Juan
  destino: string;            // Caribe Sur
  escalas: string[];          // ["Aruba", "Curazao", ...]
  salida: string;             // AAAA-MM-DD
  noches: number;
  precioCents: number;        // desde, por persona, cabina interior, con tasas portuarias si se conocen
  precioAnteriorCents: number | null;
  cabina: string;             // Interior
  incluye: string;            // "Comidas principales y entretenimiento a bordo"
  enlace: string | null;      // enlace de afiliado de Expedia para este crucero
  revisadoEn: string;
  venceEn: string;
  estado: EstadoCrucero;
  ejemplo: boolean;
};

// Códigos de naviera del buscador de cruceros de Expedia (salen en sus páginas
// "Cruise-Line-Info", botón "View all sailings"). Las que no están aquí se buscan sin filtro de naviera.
const NAVIERA_EXPEDIA: Record<string, number> = {
  Carnival: 1, Celebrity: 2, Disney: 4, Norwegian: 6, Princess: 7, "Royal Caribbean": 8, MSC: 982,
};

// Código de puerto del buscador de Expedia.
const PUERTO_EXPEDIA: Record<string, string> = { "San Juan": "SJU" };

function mdy(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCMonth() + 1)}/${p(d.getUTCDate())}/${d.getUTCFullYear()}`;
}

/** Búsqueda de Expedia ya llena con el puerto, la naviera y la fecha de salida de este crucero. */
export function busquedaExpedia(c: Pick<Crucero, "naviera" | "puerto" | "salida">): string {
  const q = new URLSearchParams({ siid: "1207601", lang: "1", searchcruise: "true" });
  const puerto = PUERTO_EXPEDIA[c.puerto.trim()];
  if (puerto) q.set("departureports", puerto);
  const naviera = NAVIERA_EXPEDIA[c.naviera];
  if (naviera) q.set("cruiseline", String(naviera));
  if (/^\d{4}-\d{2}-\d{2}$/.test(c.salida)) {
    // Margen de 2 días por si la naviera mueve la hora o la fecha de salida.
    q.set("startdate", mdy(c.salida, -2));
    q.set("enddate", mdy(c.salida, 2));
  }
  q.set("sortcolumn", "departureDate");
  q.set("sortorder", "asc");
  return `https://www.expedia.com/swift/cruise?${q}`;
}

/**
 * Enlace del botón "Ver en Expedia":
 * 1. El enlace de afiliado que se pegó para ese crucero en /admin (lleva comisión).
 * 2. Si no hay, la búsqueda de Expedia con su puerto, naviera y fecha (sin comisión).
 */
export function enlaceExpedia(c: Pick<Crucero, "enlace" | "naviera" | "puerto" | "salida">): { url: string; afiliado: boolean } {
  if (c.enlace && esEnlaceExpedia(c.enlace)) return { url: c.enlace, afiliado: true };
  return { url: busquedaExpedia(c), afiliado: false };
}

export function esEnlaceExpedia(url: string): boolean {
  return /^https:\/\/([a-z0-9-]+\.)*expedia\.[a-z.]+\//i.test(url.trim());
}

export function regresoCrucero(c: Pick<Crucero, "salida" | "noches">): string {
  const d = new Date(`${c.salida}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + c.noches);
  return d.toISOString().slice(0, 10);
}

export const NAVIERAS = ["Royal Caribbean", "Carnival", "Celebrity", "MSC", "Norwegian", "Virgin Voyages", "Princess", "Disney", "Otra"];

const ahora = "2026-12-19T12:00:00Z";
const ej = (c: Omit<Crucero, "revisadoEn" | "estado" | "ejemplo" | "enlace" | "precioAnteriorCents" | "cabina" | "incluye"> & Partial<Crucero>): Crucero => ({
  precioAnteriorCents: null, cabina: "Interior", incluye: "Comidas principales y entretenimiento a bordo",
  enlace: null, revisadoEn: ahora, estado: "publicado", ejemplo: true, ...c,
});

// Ejemplos para ver el diseño. Precios y fechas NO son reales.
export const CRUCEROS_DEMO: Crucero[] = [
  ej({ id: "rc-sju-caribe-sur-feb", naviera: "Royal Caribbean", barco: "Barco de ejemplo", puerto: "San Juan", destino: "Caribe Sur",
    escalas: ["San Juan", "Aruba", "Curazao", "Bonaire", "San Juan"], salida: "2027-02-14", noches: 7, precioCents: 64900, precioAnteriorCents: 79900, venceEn: "2027-02-01" }),
  ej({ id: "ccl-sju-islas-mar", naviera: "Carnival", barco: "Barco de ejemplo", puerto: "San Juan", destino: "Islas Vírgenes y Antillas",
    escalas: ["San Juan", "St. Thomas", "St. Kitts", "Barbados", "San Juan"], salida: "2027-03-06", noches: 7, precioCents: 52900, venceEn: "2027-02-20" }),
  ej({ id: "cel-sju-antillas-abr", naviera: "Celebrity", barco: "Barco de ejemplo", puerto: "San Juan", destino: "Caribe Sur",
    escalas: ["San Juan", "St. Maarten", "Antigua", "Santa Lucía", "Barbados", "San Juan"], salida: "2027-04-10", noches: 7, precioCents: 89900, cabina: "Balcón", venceEn: "2027-03-25" }),
  ej({ id: "msc-sju-corto-ene", naviera: "MSC", barco: "Barco de ejemplo", puerto: "San Juan", destino: "Escapada corta",
    escalas: ["San Juan", "St. Thomas", "Tórtola", "San Juan"], salida: "2027-01-23", noches: 4, precioCents: 34900, venceEn: "2027-01-10" }),
  ej({ id: "ncl-sju-caribe-may", naviera: "Norwegian", barco: "Barco de ejemplo", puerto: "San Juan", destino: "Caribe Oriental",
    escalas: ["San Juan", "St. Thomas", "Antigua", "Dominica", "Martinica", "San Juan"], salida: "2027-05-08", noches: 7, precioCents: 59900, venceEn: "2027-04-20" }),
  ej({ id: "vv-sju-adultos-jun", naviera: "Virgin Voyages", barco: "Barco de ejemplo", puerto: "San Juan", destino: "Caribe (solo adultos)",
    escalas: ["San Juan", "St. Croix", "Tórtola", "St. Maarten", "San Juan"], salida: "2027-06-12", noches: 5, precioCents: 74900, incluye: "Comidas, propinas básicas y Wi‑Fi", venceEn: "2027-05-25" }),
];
