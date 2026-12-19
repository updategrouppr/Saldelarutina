import type { Oferta } from "./data";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function dinero(cents: number): string {
  const v = cents / 100;
  return "US$" + (Number.isInteger(v) ? v.toString() : v.toFixed(2));
}

function partes(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return { a, m, d };
}

export function fechaCorta(iso: string): string {
  const { m, d } = partes(iso);
  return `${d} ${MESES[m - 1]}`;
}

export function fechaLarga(iso: string): string {
  const { a, m, d } = partes(iso);
  return `${d} de ${MESES_LARGOS[m - 1]} de ${a}`;
}

export function rangoFechas(o: Oferta): string {
  const { a } = partes(o.salida);
  if (!o.regreso) return `${fechaCorta(o.salida)} ${a} · solo ida`;
  return `${fechaCorta(o.salida)} – ${fechaCorta(o.regreso)} ${partes(o.regreso).a}`;
}

export function noches(o: Oferta): number | null {
  if (!o.regreso) return null;
  const ms = Date.parse(o.regreso) - Date.parse(o.salida);
  return Math.round(ms / 86400000);
}

export function mesDe(iso: string): number {
  return partes(iso).m;
}

export function nombreMes(m: number): string {
  return MESES_LARGOS[m - 1];
}

/** Hora de revisión en hora de Puerto Rico (AST). */
export function revisado(iso: string): string {
  const f = new Date(iso);
  const t = f.toLocaleString("es-PR", {
    timeZone: "America/Puerto_Rico",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  return `${t} AST`;
}

/** Ahorro solo si hay precio anterior comparable (manual de marca, p. 14). */
export function ahorro(o: Oferta): { cents: number; pct: number } | null {
  if (!o.precioAnteriorCents || o.precioAnteriorCents <= o.precioCents) return null;
  const cents = o.precioAnteriorCents - o.precioCents;
  return { cents, pct: Math.round((cents / o.precioAnteriorCents) * 100) };
}

/**
 * Enlace a Google Flights. El parámetro q no está documentado oficialmente:
 * validar antes de lanzar (guía de desarrollo, p. 6). Si falla, usar la URL base.
 */
export function enlaceGoogleFlights(o: Oferta): string {
  const q = o.regreso
    ? `Flights from ${o.origen} to ${o.destino} on ${o.salida} through ${o.regreso}`
    : `One way flights from ${o.origen} to ${o.destino} on ${o.salida}`;
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}&curr=USD&hl=es-419&gl=PR`;
}

const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

/** "vie 12/2" al estilo de los buscadores. */
export function diaCorto(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  return `${DIAS[dia]} ${d}/${m}`;
}

// El robot guarda el código IATA de la aerolínea; aquí se muestra el nombre.
const AEROLINEAS: Record<string, string> = {
  AA: "American", B6: "JetBlue", DL: "Delta", UA: "United", WN: "Southwest", F9: "Frontier", NK: "Spirit",
  AS: "Alaska", G4: "Allegiant", SY: "Sun Country", AC: "Air Canada", WS: "WestJet", TS: "Air Transat",
  IB: "Iberia", UX: "Air Europa", BA: "British Airways", AF: "Air France", KL: "KLM", LH: "Lufthansa",
  TP: "TAP Portugal", AZ: "ITA Airways", VS: "Virgin Atlantic", CM: "Copa", AV: "Avianca", LA: "LATAM",
  AM: "Aeroméxico", Y4: "Volaris", VB: "Viva", DM: "Arajet", JY: "interCaribbean", "5Y": "Atlas",
  LI: "LIAT", BW: "Caribbean Airlines", PU: "Plus Ultra", "9V": "Avior", P5: "Wingo", "2K": "Avianca Ecuador",
  H2: "SKY", JA: "JetSMART", G3: "GOL", AD: "Azul", TK: "Turkish", EK: "Emirates", QR: "Qatar",
};
export function nombreAerolinea(codigo: string): string {
  return AEROLINEAS[codigo?.toUpperCase()] ?? codigo;
}
