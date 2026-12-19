// Datos de DEMOSTRACIÓN. Todas las tarifas son ilustrativas y están marcadas
// como "Ejemplo" en pantalla. En producción las ofertas salen del panel
// interno (/admin) después de validarlas con el proveedor.

export type Aeropuerto = { codigo: string; ciudad: string };

export const ORIGENES: Aeropuerto[] = [
  { codigo: "SJU", ciudad: "San Juan" },
  { codigo: "BQN", ciudad: "Aguadilla" },
  { codigo: "PSE", ciudad: "Ponce" },
];

export const REGIONES = [
  "Estados Unidos",
  "Caribe",
  "Latinoamérica",
  "Europa",
  "Canadá",
  "Otros",
] as const;
export type Region = (typeof REGIONES)[number];

export type EstadoOferta = "borrador" | "revisada" | "publicada" | "vencida";

export type Oferta = {
  id: string;
  origen: string; // código IATA
  destino: string; // código IATA
  ciudad: string;
  pais: string;
  region: Region;
  aerolinea: string;
  salida: string; // AAAA-MM-DD
  regreso: string | null; // null = solo ida
  precioCents: number; // por persona, USD, tasas incluidas
  precioAnteriorCents: number | null; // solo si hay evidencia comparable
  escalas: number;
  equipaje: string;
  fuente: string; // quién vende el boleto
  revisadoEn: string; // ISO UTC
  venceEn: string; // AAAA-MM-DD
  estado: EstadoOferta;
  ejemplo: boolean;
  enlace?: string | null; // enlace al vendedor (afiliado), si existe
};

const r = "2026-12-18T14:30:00Z";

export const OFERTAS_DEMO: Oferta[] = [
  { id: "sju-mad-may", origen: "SJU", destino: "MAD", ciudad: "Madrid", pais: "España", region: "Europa", aerolinea: "Iberia", salida: "2027-05-08", regreso: "2027-05-15", precioCents: 39900, precioAnteriorCents: 49900, escalas: 0, equipaje: "Artículo personal. Sin maleta facturada.", fuente: "Iberia", revisadoEn: r, venceEn: "2027-01-10", estado: "publicada", ejemplo: true },
  { id: "sju-mco-feb", origen: "SJU", destino: "MCO", ciudad: "Orlando", pais: "Estados Unidos", region: "Estados Unidos", aerolinea: "Frontier", salida: "2027-02-12", regreso: "2027-02-16", precioCents: 8900, precioAnteriorCents: null, escalas: 0, equipaje: "Artículo personal. Equipaje de mano con cargo.", fuente: "Frontier", revisadoEn: r, venceEn: "2027-01-05", estado: "publicada", ejemplo: true },
  { id: "sju-bos-mar", origen: "SJU", destino: "BOS", ciudad: "Boston", pais: "Estados Unidos", region: "Estados Unidos", aerolinea: "JetBlue", salida: "2027-03-04", regreso: "2027-03-09", precioCents: 18900, precioAnteriorCents: 24900, escalas: 0, equipaje: "Artículo personal y equipaje de mano.", fuente: "JetBlue", revisadoEn: r, venceEn: "2027-01-15", estado: "publicada", ejemplo: true },
  { id: "sju-mde-ene", origen: "SJU", destino: "MDE", ciudad: "Medellín", pais: "Colombia", region: "Latinoamérica", aerolinea: "Avianca", salida: "2027-01-21", regreso: "2027-01-27", precioCents: 23800, precioAnteriorCents: null, escalas: 1, equipaje: "Artículo personal. Por confirmar con el proveedor.", fuente: "Avianca", revisadoEn: r, venceEn: "2027-01-02", estado: "publicada", ejemplo: true },
  { id: "bqn-ewr-mar", origen: "BQN", destino: "EWR", ciudad: "Newark", pais: "Estados Unidos", region: "Estados Unidos", aerolinea: "United", salida: "2027-03-18", regreso: "2027-03-23", precioCents: 21900, precioAnteriorCents: null, escalas: 0, equipaje: "Artículo personal y equipaje de mano.", fuente: "United", revisadoEn: r, venceEn: "2027-01-20", estado: "publicada", ejemplo: true },
  { id: "bqn-mco-feb", origen: "BQN", destino: "MCO", ciudad: "Orlando", pais: "Estados Unidos", region: "Estados Unidos", aerolinea: "JetBlue", salida: "2027-02-05", regreso: "2027-02-09", precioCents: 12900, precioAnteriorCents: 16900, escalas: 0, equipaje: "Artículo personal.", fuente: "JetBlue", revisadoEn: r, venceEn: "2027-01-08", estado: "publicada", ejemplo: true },
  { id: "pse-jfk-abr", origen: "PSE", destino: "JFK", ciudad: "Nueva York", pais: "Estados Unidos", region: "Estados Unidos", aerolinea: "JetBlue", salida: "2027-04-09", regreso: "2027-04-14", precioCents: 20900, precioAnteriorCents: null, escalas: 0, equipaje: "Artículo personal.", fuente: "JetBlue", revisadoEn: r, venceEn: "2027-01-25", estado: "publicada", ejemplo: true },
  { id: "sju-pty-mar", origen: "SJU", destino: "PTY", ciudad: "Ciudad de Panamá", pais: "Panamá", region: "Latinoamérica", aerolinea: "Copa Airlines", salida: "2027-03-11", regreso: "2027-03-16", precioCents: 27900, precioAnteriorCents: 33900, escalas: 0, equipaje: "Artículo personal y maleta facturada.", fuente: "Copa Airlines", revisadoEn: r, venceEn: "2027-01-12", estado: "publicada", ejemplo: true },
  { id: "sju-sdq-feb", origen: "SJU", destino: "SDQ", ciudad: "Santo Domingo", pais: "República Dominicana", region: "Caribe", aerolinea: "Arajet", salida: "2027-02-19", regreso: "2027-02-22", precioCents: 11900, precioAnteriorCents: null, escalas: 0, equipaje: "Artículo personal.", fuente: "Arajet", revisadoEn: r, venceEn: "2027-01-09", estado: "publicada", ejemplo: true },
  { id: "sju-yyz-ene", origen: "SJU", destino: "YYZ", ciudad: "Toronto", pais: "Canadá", region: "Canadá", aerolinea: "Air Canada", salida: "2027-01-28", regreso: "2027-02-03", precioCents: 29600, precioAnteriorCents: null, escalas: 1, equipaje: "Artículo personal y equipaje de mano.", fuente: "Air Canada", revisadoEn: r, venceEn: "2027-01-04", estado: "publicada", ejemplo: true },
  { id: "sju-fco-jun", origen: "SJU", destino: "FCO", ciudad: "Roma", pais: "Italia", region: "Europa", aerolinea: "Iberia", salida: "2027-06-03", regreso: "2027-06-12", precioCents: 52900, precioAnteriorCents: 64900, escalas: 1, equipaje: "Artículo personal. Sin maleta facturada.", fuente: "Iberia", revisadoEn: r, venceEn: "2027-01-18", estado: "publicada", ejemplo: true },
  { id: "sju-cun-abr", origen: "SJU", destino: "CUN", ciudad: "Cancún", pais: "México", region: "Latinoamérica", aerolinea: "Spirit", salida: "2027-04-22", regreso: "2027-04-27", precioCents: 24500, precioAnteriorCents: null, escalas: 1, equipaje: "Artículo personal.", fuente: "Spirit", revisadoEn: r, venceEn: "2026-12-15", estado: "vencida", ejemplo: true },
];

export const PREMIUM = {
  precioCents: 250,
  moneda: "USD",
  alertasActivas: 5,
};
