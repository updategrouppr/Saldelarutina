// Cruceros curados por el equipo. No hay API de precios de cruceros:
// cada crucero se carga a mano (panel /admin o tabla "cruceros" en Supabase)
// con su enlace de afiliado de Expedia.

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

// [PENDIENTE] Cuando Expedia apruebe a Christian, en Vercel → Environment Variables:
// NEXT_PUBLIC_EXPEDIA_CRUCEROS_URL = su enlace de afiliado a la página de cruceros de Expedia.
// Se usa cuando un crucero no tiene enlace propio.
const CRUCEROS_EXPEDIA = "https://www.expedia.com/Cruises";

export function enlaceExpedia(c: Pick<Crucero, "enlace">): { url: string; afiliado: boolean } {
  if (c.enlace && /^https:\/\/([a-z0-9-]+\.)*expedia\.[a-z.]+\//i.test(c.enlace)) return { url: c.enlace, afiliado: true };
  const general = process.env.NEXT_PUBLIC_EXPEDIA_CRUCEROS_URL;
  if (general && /^https:\/\//.test(general)) return { url: general, afiliado: true };
  return { url: CRUCEROS_EXPEDIA, afiliado: false };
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
