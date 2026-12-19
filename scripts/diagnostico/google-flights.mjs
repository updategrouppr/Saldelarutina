// Prueba varios formatos de enlace a Google Flights como iPhone y como escritorio.
// Para cada uno dice si Google abrió resultados con la ruta y fechas puestas.
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";

const RUTAS = process.env.UNA ? [["SJU", "MAD", "2027-02-12", "2027-02-19"], ["JFK", "LHR", "2027-02-12", "2027-02-19"], ["/m/02_286", "/m/04jpl", "2027-02-12", "2027-02-19"]] : [
  ["SJU", "MAD", "2027-02-12", "2027-02-19"],
  ["SJU", "ORD", "2027-01-20", "2027-01-27"],
  ["BQN", "MCO", "2027-03-05", "2027-03-10"],
];

const varint = (n) => { const o = []; while (n > 127) { o.push((n & 127) | 128); n = Math.floor(n / 128); } o.push(n); return o; };
const fv = (f, v) => [...varint(f << 3), ...varint(v)];
const fb = (f, b) => [...varint((f << 3) | 2), ...varint(b.length), ...b];
const tx = (s) => [...Buffer.from(s)];
const b64 = (b, web) => web ? Buffer.from(b).toString("base64url") : encodeURIComponent(Buffer.from(b).toString("base64"));
function tfs({ tipo, cabecera, extra }, a, b, ida, vuelta) {
  const ap = (c) => (c.startsWith("/m/") ? [...fv(1, 2), ...fb(2, tx(c))] : tipo ? [...fv(1, 1), ...fb(2, tx(c))] : fb(2, tx(c)));
  const tramo = (f, x, y) => [...fb(2, tx(f)), ...fb(13, ap(x)), ...fb(14, ap(y))];
  return b64([
    ...(cabecera ? [...fv(1, 28), ...fv(2, 2)] : []),
    ...fb(3, tramo(ida, a, b)), ...fb(3, tramo(vuelta, b, a)),
    ...fv(8, 1), ...fv(9, 1),
    ...(extra ? [...fv(14, 1), ...fb(16, [0x08, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01])] : []),
    ...fv(19, 1),
  ], extra);
}
const FORMATOS = {
  actual: (a, b, i, v) => `https://www.google.com/travel/flights/search?tfs=${tfs({ tipo: 1, cabecera: 1 }, a, b, i, v)}&curr=USD&hl=es-419&gl=PR`,
  google: (a, b, i, v) => `https://www.google.com/travel/flights/search?tfs=${tfs({ tipo: 1, cabecera: 1, extra: 1 }, a, b, i, v)}&tfu=EgYIABABGAA&curr=USD&hl=es-419&gl=PR`,
  simple: (a, b, i, v) => `https://www.google.com/travel/flights/search?tfs=${tfs({}, a, b, i, v)}&curr=USD&hl=es-419&gl=PR`,
  sinSearch: (a, b, i, v) => `https://www.google.com/travel/flights?tfs=${tfs({ tipo: 1, cabecera: 1 }, a, b, i, v)}&curr=USD&hl=es-419&gl=PR`,
  qIngles: (a, b, i, v) => `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights to ${b} from ${a} on ${i} through ${v}`)}&curr=USD&hl=es-419&gl=PR`,
  qBuscar: (a, b, i, v) => `https://www.google.com/travel/flights/search?q=${encodeURIComponent(`Flights to ${b} from ${a} on ${i} through ${v}`)}&curr=USD&hl=es-419&gl=PR`,
  qEnUS: (a, b, i, v) => `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights to ${b} from ${a} on ${i} through ${v}`)}&curr=USD&hl=en&gl=US`,
};
const solo = process.env.FORMATOS?.split(",").filter(Boolean);

mkdirSync("capturas", { recursive: true });
const b = await chromium.launch();

// Control: llenar el formulario como una persona y ver qué enlace arma Google.
if (process.env.CONTROL) {
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-US" });
  const p = await c.newPage();
  try {
    await p.goto("https://www.google.com/travel/flights?hl=en&gl=US&curr=USD", { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(4000);
    for (const [etiqueta, codigo] of [["Where from?", "SJU"], ["Where to?", "MAD"]]) {
      const i = p.locator(`input[aria-label="${etiqueta}"]`).first();
      await i.click(); await p.keyboard.press("Control+A"); await p.keyboard.type(codigo, { delay: 80 });
      await p.waitForTimeout(2000);
      await p.locator('[role="option"]').first().click();
      await p.waitForTimeout(800);
    }
    await p.locator('button[aria-label="Search"], button:has-text("Search")').first().click();
    await p.waitForTimeout(9000);
    const cuerpo = (await p.innerText("body")).replace(/\s+/g, " ");
    console.log(`[control] final=${p.url()}\n   resultados=${/(Top departing|Best departing|Departing flights|Other departing)/i.test(cuerpo)}\n   texto=${cuerpo.slice(0, 500)}`);
    await p.screenshot({ path: "capturas/control.png" });
  } catch (e) { console.log(`[control] ERROR ${e.message.split("\n")[0]}`); await p.screenshot({ path: "capturas/control.png" }).catch(() => {}); }
  await c.close();
}
for (const [equipo, ctx] of [["iphone", { ...devices["iPhone 13"], locale: "es-419" }], ["pc", { viewport: { width: 1280, height: 900 }, locale: "es-419" }]]) {
  for (const [nombre, f] of Object.entries(FORMATOS)) {
    if (solo?.length && !solo.includes(nombre)) continue;
    for (const [n, r] of RUTAS.entries()) {
      const c = await b.newContext(ctx);
      const p = await c.newPage();
      const fallas = [];
      p.on("response", (x) => { if (x.status() >= 400) fallas.push(`${x.status()} ${x.url().slice(0, 90)}`); });
      const url = f(...r);
      try {
        await p.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
        await p.waitForTimeout(8000);
        const campos = await p.$$eval("input", (xs) => xs.filter((x) => x.value && x.offsetParent).map((x) => `${x.getAttribute("aria-label") ?? x.placeholder ?? "?"}=${x.value}`));
        const cuerpo = (await p.innerText("body")).replace(/\s+/g, " ");
        const resultados = /(Mejores vuelos|Vuelos de ida principales|Vuelos de salida|Otros vuelos|Top departing|Best departing|Departing flights)/i.test(cuerpo);
        const precios = (cuerpo.match(/US\$\s?\d|\$\d/g) ?? []).length;
        const ciudades = [r[0], r[1]].filter((x) => cuerpo.includes(x)).join("+");
        console.log(`[${equipo}] ${nombre} ${r[0]}-${r[1]}: resultados=${resultados} precios=${precios} codigos=${ciudades || "-"}\n   final=${p.url().slice(0, 140)}\n   campos=${campos.join(" | ").slice(0, 300)}\n   fallas=${fallas.slice(0, 6).join(" ; ")}`);
        {
          console.log(`   texto=${cuerpo.slice(0, 400)}`);
          await p.screenshot({ path: `capturas/${equipo}-${nombre}-${n}.png` });
        }
      } catch (e) { console.log(`[${equipo}] ${nombre} ${r[0]}-${r[1]}: ERROR ${e.message.split("\n")[0]}`); }
      await c.close();
    }
  }
}
await b.close();
