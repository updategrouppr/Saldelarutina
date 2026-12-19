// Enlace a Google Flights con ruta, fechas, ida y vuelta, 1 adulto y económica ya puestos.
// Usa el parámetro "tfs" (el mismo que Google pone en sus enlaces de resultados):
// un mensaje protobuf en base64. El parámetro "q" (texto) en el celular abre la portada.
import type { Oferta } from "./data";

// Aeropuerto principal para los códigos de ciudad que devuelve Travelpayouts.
const PRINCIPAL: Record<string, string> = {
  CHI: "ORD", ORL: "MCO", NYC: "JFK", WAS: "IAD", HOU: "IAH", DTT: "DTW", QMI: "MIA", QLA: "LAX",
  YTO: "YYZ", YMQ: "YUL", LON: "LHR", PAR: "CDG", ROM: "FCO", MIL: "MXP", BER: "BER", STO: "ARN",
  MOW: "SVO", TYO: "NRT", OSA: "KIX", SEL: "ICN", SAO: "GRU", RIO: "GIG", BUE: "EZE", BJS: "PEK",
  SHA: "PVG", MEX: "MEX", BOG: "BOG", SDQ: "SDQ", PUJ: "PUJ", REK: "KEF", OSL: "OSL",
};

function varint(n: number): number[] {
  const out: number[] = [];
  while (n > 127) { out.push((n & 127) | 128); n = Math.floor(n / 128); }
  out.push(n);
  return out;
}
const campoVarint = (campo: number, valor: number) => [...varint((campo << 3) | 0), ...varint(valor)];
function campoBytes(campo: number, bytes: number[]): number[] {
  return [...varint((campo << 3) | 2), ...varint(bytes.length), ...bytes];
}
const texto = (s: string) => Array.from(new TextEncoder().encode(s));

function tramo(fecha: string, desde: string, hasta: string): number[] {
  return [
    ...campoBytes(2, texto(fecha)),
    ...campoBytes(13, [...campoVarint(1, 1), ...campoBytes(2, texto(desde))]), // 1 = aeropuerto
    ...campoBytes(14, [...campoVarint(1, 1), ...campoBytes(2, texto(hasta))]),
  ];
}

// Google usa base64 "web" (- y _ en vez de + y /) y sin relleno "=".
function base64(bytes: number[]): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = typeof btoa === "function" ? btoa(bin) : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Campos 14 y 16 tal cual aparecen en los enlaces que arma el propio Google (16.1 = sin límite).
const SIN_LIMITE = [0x08, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01];

// El enlace de Aviasales trae los aeropuertos exactos de la ida: …SJUORD… directo o …SJUMCOMDW… con escalas
// (primero = salida, último = llegada). Si no se puede leer, se usa el principal de la ciudad.
export function aeropuertos(o: Pick<Oferta, "origen" | "destino" | "enlace">): [string, string] {
  const m = o.enlace?.match(/[?&]t=[A-Z0-9]{2}\d+?((?:[A-Z]{3}){2,})\d/);
  const ida = m?.[1];
  if (ida && ida.slice(0, 3) === o.origen) return [ida.slice(0, 3), ida.slice(-3)];
  return [PRINCIPAL[o.origen] ?? o.origen, PRINCIPAL[o.destino] ?? o.destino];
}

export function enlaceGoogleFlights(o: Pick<Oferta, "origen" | "destino" | "salida" | "regreso" | "enlace">): string {
  const [desde, hasta] = aeropuertos(o);
  const bytes = [
    ...campoVarint(1, 28), ...campoVarint(2, 2), // cabecera que Google pone en sus propios enlaces
    ...campoBytes(3, tramo(o.salida, desde, hasta)),
    ...(o.regreso ? campoBytes(3, tramo(o.regreso, hasta, desde)) : []),
    ...campoVarint(8, 1),               // 1 adulto
    ...campoVarint(9, 1),               // económica
    ...campoVarint(14, 1),
    ...campoBytes(16, SIN_LIMITE),
    ...campoVarint(19, o.regreso ? 1 : 2), // ida y vuelta / solo ida
  ];
  // Mismo orden de campos y mismo "tfu" que los enlaces de resultados de Google.
  return `https://www.google.com/travel/flights/search?tfs=${base64(bytes)}&tfu=EgYIABABGAA&curr=USD&hl=es-419&gl=PR`;
}
