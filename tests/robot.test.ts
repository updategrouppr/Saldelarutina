import { test } from "node:test";
import assert from "node:assert/strict";
import { coincide, debeAvisar, evaluarPrecio, mejoresPorDestino, normalizar, claveAviso, type AlertaBD, type OfertaParaAviso } from "../scripts/robot/logica";
import { regionDe } from "../scripts/robot/regiones";
import { cuerpoTexto } from "../scripts/robot/correo";
import { enlaceAfiliado } from "../scripts/robot/travelpayouts";
import { correr, urlSupabase, tipoLlave } from "../scripts/robot/index";

const hoy = new Date("2026-12-19T12:00:00Z");

test("normaliza y descarta tarifas que no sirven", () => {
  const base = { origin: "SJU", destination: "MAD", price: 449, airline: "IB", departure_at: "2027-05-08T10:00:00-04:00", return_at: "2027-05-15T12:00:00+02:00", transfers: 1, return_transfers: 0 };
  const i = normalizar(base, hoy)!;
  assert.equal(i.precioCents, 44900);
  assert.equal(i.salida, "2027-05-08");
  assert.equal(i.escalas, 1);
  assert.equal(normalizar({ ...base, return_at: undefined }, hoy), null, "solo ida se descarta");
  assert.equal(normalizar({ ...base, return_at: "2027-05-09T10:00:00Z" }, hoy), null, "1 noche se descarta");
  assert.equal(normalizar({ ...base, departure_at: "2026-12-19T20:00:00Z", return_at: "2026-12-25T10:00:00Z" }, hoy), null, "sale hoy");
});

test("se queda con la más barata por destino y mes", () => {
  const mk = (salida: string, p: number) => ({ origen: "SJU", destino: "MAD", salida, regreso: "2027-05-20", precioCents: p, aerolinea: "", escalas: 0, encontradoEn: null });
  const r = mejoresPorDestino([mk("2027-05-08", 50000), mk("2027-05-10", 45000), mk("2027-06-01", 60000)]);
  assert.equal(r.length, 2);
  assert.equal(r.find((x) => x.salida.startsWith("2027-05"))!.precioCents, 45000);
});

test("precio bajo según la guía: mediana US$500 y oferta US$410 = 18 %", () => {
  const ev = evaluarPrecio(41000, Array(12).fill(50000), 50000);
  assert.equal(ev.precioBajo, true);
  assert.equal(ev.pctBajoMediana, 18);
  assert.equal(ev.precioAnteriorCents, 50000);
});

test("con tres días de datos solo hay precio, sin referencia", () => {
  const ev = evaluarPrecio(41000, [50000, 52000, 49000], null);
  assert.equal(ev.referenciaCents, null);
  assert.equal(ev.precioBajo, false);
  assert.equal(ev.precioAnteriorCents, null);
});

const alerta: AlertaBD = { id: "a1", usuario_id: "u1", origen: "SJU", region: "Europa", mes: 5, presupuesto_cents: 50000, activa: true };
const oferta = (p: number): OfertaParaAviso => ({ id: "sju-mad-2027-05-08-2027-05-15", origen: "SJU", destino: "MAD", salida: "2027-05-08", regreso: "2027-05-15", precio_cents: p, region: "Europa", estado: "publicada" });

test("prueba obligatoria 2: alerta estricta < US$500 solo avisa US$449", () => {
  assert.equal(coincide(alerta, oferta(52500)), false);
  assert.equal(coincide(alerta, oferta(50000)), false);
  assert.equal(coincide(alerta, oferta(44900)), true);
});

test("no repite avisos y respeta 24 h salvo bajada extra de 10 %", () => {
  const o = oferta(44900);
  const previo = { alerta_id: "a1", precio_cents: 44900, enviado_en: "2026-12-19T08:00:00Z", clave: claveAviso("a1", o) };
  assert.equal(debeAvisar(alerta, o, [previo], hoy), false, "misma clave");
  assert.equal(debeAvisar(alerta, oferta(43000), [previo], hoy), false, "menos de 10 % en < 24 h");
  assert.equal(debeAvisar(alerta, oferta(40000), [previo], hoy), true, "bajó 10 % o más");
  assert.equal(debeAvisar(alerta, oferta(43000), [{ ...previo, enviado_en: "2026-12-18T08:00:00Z" }], hoy), true, "pasaron 24 h");
});

test("regiones", () => {
  assert.equal(regionDe("es"), "Europa");
  assert.equal(regionDe("DO"), "Caribe");
  assert.equal(regionDe("CO"), "Latinoamérica");
  assert.equal(regionDe("US"), "Estados Unidos");
  assert.equal(regionDe("JP"), "Otros");
});

test("correo incluye ruta, fechas con año, límite y gestión de avisos", () => {
  const t = cuerpoTexto([{ ciudad: "Madrid", origen: "SJU", destino: "MAD", salida: "2027-05-08", regreso: "2027-05-15", precioCents: 44900, presupuestoCents: 50000, aerolinea: "Iberia", escalas: 1, revisadoEn: "2026-12-19T14:30:00Z", url: "https://x/ofertas/1" }], "https://x/alertas");
  assert.match(t, /8 de mayo de 2027 al 15 de mayo de 2027/);
  assert.match(t, /US\$449 por persona/);
  assert.match(t, /Tu límite era US\$500/);
  assert.match(t, /10:30 a\. m\. AST/);
  assert.match(t, /gestionar mis avisos/);
});

test("enlace de afiliado lleva el marker", () => {
  const u = enlaceAfiliado("/search/SJU0805MAD15051?t=abc", "12345")!;
  assert.match(u, /^https:\/\/www\.aviasales\.com\/search\/SJU0805MAD15051\?/);
  assert.match(u, /marker=12345/);
});

test("ejecución en modo prueba con una API falsa", async () => {
  process.env.MODO = "prueba";
  process.env.TRAVELPAYOUTS_TOKEN = "falso";
  const falso: typeof fetch = async (input) => {
    const url = new URL(String(input));
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
    if (url.pathname.endsWith("cities.json")) return json([{ code: "MAD", name: "Madrid", country_code: "ES" }, { code: "MCO", name: "Orlando", country_code: "US" }]);
    if (url.pathname.endsWith("countries.json")) return json([{ code: "ES", name: "España" }, { code: "US", name: "Estados Unidos" }]);
    const origen = url.searchParams.get("origin")!;
    const mes = url.searchParams.get("departure_at")!;
    if (origen === "PSE") return new Response("caído", { status: 503 });
    return json({ success: true, data: [
      { origin: origen, destination: "MAD", price: 449, airline: "IB", departure_at: `${mes}-10T10:00:00Z`, return_at: `${mes}-17T10:00:00Z`, transfers: 0, link: "/search/x" },
      { origin: origen, destination: "MCO", price: 99, airline: "NK", departure_at: `${mes}-12T10:00:00Z`, return_at: `${mes}-16T10:00:00Z`, transfers: 0, link: "/search/y" },
    ] });
  };
  const r = await correr({ fetcher: falso, ahora: hoy });
  assert.equal(r.consultas, 12, "SJU y BQN × 6 meses");
  assert.ok(r.ofertas > 0);
  assert.ok(r.errores.some((e) => e.startsWith("PSE")), "registra la fuente caída");
});

test("acepta la URL de Supabase completa o solo el ID", () => {
  assert.equal(urlSupabase("abcdefghijklmnopqrst"), "https://abcdefghijklmnopqrst.supabase.co");
  assert.equal(urlSupabase("https://abcd1234xyz.supabase.co/"), "https://abcd1234xyz.supabase.co");
  assert.equal(urlSupabase("https://abcd1234xyz.supabase.co/rest/v1/"), "https://abcd1234xyz.supabase.co");
});

test("distingue la llave secreta de la pública", () => {
  const jwt = (rol: string) => ["e30", Buffer.from(JSON.stringify({ role: rol })).toString("base64url"), "x"].join(".");
  assert.equal(tipoLlave("sb_secret_abc"), "secreta");
  assert.equal(tipoLlave("sb_publishable_abc"), "publica");
  assert.equal(tipoLlave(jwt("service_role")), "secreta");
  assert.equal(tipoLlave(jwt("anon")), "publica");
});
