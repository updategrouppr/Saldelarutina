// Abre enlaces de Google Flights como un iPhone y muestra qué carga (para verificar enlaces de ofertas).
import { chromium, devices } from "playwright";
const urls = process.argv.slice(2);
const b = await chromium.launch();
for (const [i, url] of urls.entries()) {
  const p = await b.newPage({ ...devices["iPhone 13"], locale: "es-419" });
  await p.goto(url, { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(9000);
  const campos = await p.$$eval("input", (xs) => xs.map((x) => x.value).filter(Boolean));
  console.log(`campos: ${campos.join(" | ")}`);
  const texto = (await p.innerText("body")).replace(/\s+/g, " ").slice(0, 700);
  console.log(`\n=== ${i + 1}: ${p.url().slice(0, 160)}\n${texto}`);
  await p.screenshot({ path: `gf-${i + 1}.png` });
}
await b.close();
