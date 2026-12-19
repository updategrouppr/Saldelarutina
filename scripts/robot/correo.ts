// Correo de alerta con Resend (https://resend.com/docs/api-reference/emails/send-email).

export type LineaAviso = {
  ciudad: string;
  origen: string;
  destino: string;
  salida: string;
  regreso: string | null;
  precioCents: number;
  presupuestoCents: number;
  aerolinea: string;
  escalas: number;
  revisadoEn: string;
  url: string; // ficha de la oferta en la web
};

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const dinero = (c: number) => "US$" + (c % 100 === 0 ? c / 100 : (c / 100).toFixed(2));
function fecha(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}
function hora(iso: string) {
  return new Date(iso).toLocaleString("es-PR", { timeZone: "America/Puerto_Rico", hour: "numeric", minute: "2-digit" }) + " AST";
}

export function asunto(lineas: LineaAviso[]) {
  return lineas.length === 1
    ? `¡${lineas[0].ciudad} entró en tu presupuesto! ${dinero(lineas[0].precioCents)}`
    : `${lineas.length} vuelos entraron en tu presupuesto`;
}

/** Texto según la guía (pág. 8): ruta, fechas con año, precio, límite, hora de revisión. */
export function cuerpoTexto(lineas: LineaAviso[], urlAvisos: string) {
  const partes = lineas.map(
    (l) =>
      `${l.ciudad}: ${l.origen} a ${l.destino}, del ${fecha(l.salida)}${l.regreso ? ` al ${fecha(l.regreso)}` : ""}. ` +
      `${dinero(l.precioCents)} por persona, ida y vuelta, ${l.escalas === 0 ? "directo" : `${l.escalas} escala`}, ${l.aerolinea}. ` +
      `Tu límite era ${dinero(l.presupuestoCents)}. Revisado a las ${hora(l.revisadoEn)}. Ver tarifa: ${l.url}`,
  );
  return [
    ...partes,
    "",
    "Los precios cambian. Confírmalo con el vendedor antes de pagar.",
    `Pausar esta alerta o gestionar mis avisos: ${urlAvisos}`,
  ].join("\n\n");
}

export function cuerpoHtml(lineas: LineaAviso[], urlAvisos: string) {
  const filas = lineas
    .map(
      (l) => `
    <tr><td style="padding:16px;border:2px solid #101114;border-radius:16px;background:#fff">
      <p style="margin:0;font:900 22px Montserrat,Arial,sans-serif">${esc(l.origen)} ✈ ${esc(l.destino)} · ${esc(l.ciudad)}</p>
      <p style="margin:6px 0;font:500 15px Arial,sans-serif">${esc(fecha(l.salida))}${l.regreso ? ` al ${esc(fecha(l.regreso))}` : ""} · ${l.escalas === 0 ? "Directo" : `${l.escalas} escala`} · ${esc(l.aerolinea)}</p>
      <p style="margin:6px 0;font:700 26px Arial,sans-serif">${dinero(l.precioCents)} <span style="font:500 13px Arial">por persona · tu límite ${dinero(l.presupuestoCents)}</span></p>
      <p style="margin:6px 0;font:500 12px Arial;color:#55585f">Revisado a las ${esc(hora(l.revisadoEn))}</p>
      <a href="${esc(l.url)}" style="display:inline-block;margin-top:8px;background:#FFE000;color:#101114;font:700 15px Arial;padding:12px 20px;border-radius:999px;text-decoration:none">Ver tarifa y equipaje</a>
    </td></tr><tr><td style="height:12px"></td></tr>`,
    )
    .join("");
  return `<!doctype html><html lang="es"><body style="margin:0;background:#F8F7F2;padding:24px">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto">
    <tr><td style="background:#101114;color:#F8F7F2;padding:20px;border-radius:16px;font:900 20px Arial">Sal de la Rutina · Viaja más. Paga menos.</td></tr>
    <tr><td style="height:16px"></td></tr>
    ${filas}
    <tr><td style="font:500 13px Arial;color:#55585f;padding:8px 4px">Los precios cambian. Confírmalo con el vendedor antes de pagar. El boleto se compra en la web del vendedor.<br><br>
      <a href="${esc(urlAvisos)}" style="color:#101114">Pausar esta alerta o gestionar mis avisos</a></td></tr>
  </table></body></html>`;
}

export async function enviar(
  { apiKey, de, para, lineas, urlAvisos, idempotencia }: { apiKey: string; de: string; para: string; lineas: LineaAviso[]; urlAvisos: string; idempotencia: string },
  fetcher: typeof fetch = fetch,
) {
  const r = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencia },
    body: JSON.stringify({ from: de, to: [para], subject: asunto(lineas), html: cuerpoHtml(lineas, urlAvisos), text: cuerpoTexto(lineas, urlAvisos) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
  return (await r.json()) as { id: string };
}
