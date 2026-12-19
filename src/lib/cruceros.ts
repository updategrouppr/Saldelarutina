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
 * 1. El enlace que se pegó para ese crucero en /admin (la página del crucero en Expedia o tu enlace de afiliado).
 * 2. Si no hay, la búsqueda de Expedia con su puerto, naviera y fecha.
 */
export function enlaceExpedia(c: Pick<Crucero, "enlace" | "naviera" | "puerto" | "salida">): { url: string; afiliado: boolean } {
  if (c.enlace && esEnlaceExpedia(c.enlace)) return { url: c.enlace.trim(), afiliado: esAfiliado(c.enlace) };
  return { url: busquedaExpedia(c), afiliado: false };
}

export function esEnlaceExpedia(url: string): boolean {
  return /^https:\/\/([a-z0-9-]+\.)*expedia\.[a-z.]+\//i.test(url.trim());
}

/** Enlaces del programa de afiliados de Expedia (expedia.com/affiliate/… o con parámetros de afiliado). */
export function esAfiliado(url: string): boolean {
  return /\/affiliate\/|[?&](affcid|afflid|clickref|my_ad)=/i.test(url);
}

export function regresoCrucero(c: Pick<Crucero, "salida" | "noches">): string {
  const d = new Date(`${c.salida}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + c.noches);
  return d.toISOString().slice(0, 10);
}

export const NAVIERAS = ["Royal Caribbean", "Carnival", "Celebrity", "MSC", "Norwegian", "Virgin Voyages", "Princess", "Disney", "Otra"];

const ahora = "2026-12-19T13:50:00Z";
const pkg = (n: number) => `https://www.expedia.com/swift/cruise/package/${n}?siid=1207601`;
const real = (c: Omit<Crucero, "revisadoEn" | "estado" | "ejemplo" | "precioAnteriorCents" | "cabina" | "incluye" | "puerto" | "noches"> & Partial<Crucero>): Crucero => ({
  puerto: "San Juan", noches: 7, precioAnteriorCents: null, cabina: "Interior", incluye: "Comidas principales y entretenimiento a bordo",
  revisadoEn: ahora, estado: "publicado", ejemplo: false, ...c,
});

// Salidas reales desde San Juan tomadas de Expedia el 2026-12-19 (precio desde, por persona, cabina interior,
// con tasas). Se muestran mientras no haya cruceros cargados en Supabase. Cada enlace abre ese crucero en Expedia.
export const CRUCEROS_DEMO: Crucero[] = [
  real({ id: "rc-vision-sju-2027-01-03", naviera: "Royal Caribbean", barco: "Vision of the Seas", destino: "Caribe Oriental y Sur",
    escalas: ["San Juan", "St. Thomas", "Antigua", "Dominica", "St. Croix", "St. Kitts", "San Juan"], salida: "2027-01-03", precioCents: 57900, venceEn: "2026-12-30", enlace: pkg(1631253) }),
  real({ id: "rc-rhapsody-sju-2027-01-30", naviera: "Royal Caribbean", barco: "Rhapsody of the Seas", destino: "Caribe Oriental",
    escalas: ["San Juan", "St. Thomas", "St. Maarten", "St. Croix", "Antigua", "Dominica", "San Juan"], salida: "2027-01-30", precioCents: 58400, venceEn: "2027-01-23", enlace: pkg(1631326) }),
  real({ id: "rc-vision-sju-2027-01-31", naviera: "Royal Caribbean", barco: "Vision of the Seas", destino: "Caribe Oriental y Sur",
    escalas: ["San Juan", "Tórtola", "Antigua", "Dominica", "St. Croix", "St. Kitts", "San Juan"], salida: "2027-01-31", precioCents: 56900, venceEn: "2027-01-24", enlace: pkg(1631338) }),
  real({ id: "rc-vision-sju-2027-03-14", naviera: "Royal Caribbean", barco: "Vision of the Seas", destino: "Caribe Oriental y Sur",
    escalas: ["San Juan", "Tórtola", "Antigua", "Dominica", "St. Croix", "St. Kitts", "San Juan"], salida: "2027-03-14", precioCents: 56900, venceEn: "2027-03-07", enlace: pkg(1631338) }),
  real({ id: "cel-summit-sju-2027-11-07", naviera: "Celebrity", barco: "Celebrity Summit", destino: "Caribe Sur",
    escalas: ["San Juan", "Dominica", "Barbados", "Santa Lucía", "Antigua", "St. Thomas", "San Juan"], salida: "2027-11-07", precioCents: 54400, venceEn: "2027-10-31", enlace: pkg(1639456) }),
  real({ id: "cel-summit-sju-2027-11-28", naviera: "Celebrity", barco: "Celebrity Summit", destino: "Caribe Sur",
    escalas: ["San Juan", "St. Thomas", "St. Kitts", "Antigua", "Santa Lucía", "Granada", "San Juan"], salida: "2027-11-28", precioCents: 56700, venceEn: "2027-11-21", enlace: pkg(1639351) }),
];
