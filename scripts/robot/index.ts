// Robot de precios de Sal de la Rutina.
// Corre en GitHub Actions 4 veces al día (ver .github/workflows/robot.yml).
//
// 1. Pide a Travelpayouts las tarifas desde SJU, BQN y PSE para los próximos meses.
// 2. Guarda cada precio visto (historial) en Supabase.
// 3. Publica la tarifa más barata por destino y mes, y marca "bajó" o "precio bajo" con evidencia.
// 4. Vence las ofertas viejas.
// 5. Avisa por correo a los miembros Premium cuya alerta coincide, sin repetir.
//
// MODO=prueba: no escribe en la base de datos ni manda correos; imprime lo que haría.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ciudades, enlaceAfiliado, paises, tarifasDesde, type TarifaTP } from "./travelpayouts";
import { regionDe } from "./regiones";
import {
  claveAviso, coincide, debeAvisar, evaluarPrecio, idOferta, mejoresPorDestino, normalizar,
  type AlertaBD, type AvisoPrevio, type Itinerario, type OfertaParaAviso,
} from "./logica";
import { enviar, type LineaAviso } from "./correo";

const ORIGENES = ["SJU", "BQN", "PSE"];

function env(nombre: string, requerido = true): string {
  const v = process.env[nombre]?.trim() ?? "";
  if (requerido && !v) throw new Error(`Falta la variable ${nombre}`);
  return v;
}

function mesesSiguientes(hoy: Date, n: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() + i, 1));
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

// Acepta la URL completa del proyecto o solo su ID ("abcd1234" → https://abcd1234.supabase.co).
export function urlSupabase(valor: string): string {
  const v = valor.trim().replace(/\/+$/, "");
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v.replace(/\/(rest|auth)\/v1.*$/i, "");
  if (/^[a-z0-9]{10,40}$/i.test(v)) return `https://${v.toLowerCase()}.supabase.co`;
  return v;
}

// Dice qué tipo de llave es, sin mostrarla. El robot necesita la "Secret" (o la service_role antigua).
export function tipoLlave(llave: string): "secreta" | "publica" | "desconocida" {
  const k = llave.trim();
  if (k.startsWith("sb_secret_")) return "secreta";
  if (k.startsWith("sb_publishable_")) return "publica";
  const partes = k.split(".");
  if (partes.length === 3) {
    try {
      const rol = JSON.parse(Buffer.from(partes[1], "base64url").toString("utf8")).role;
      if (rol === "service_role") return "secreta";
      if (rol === "anon") return "publica";
    } catch { /* no es JWT */ }
  }
  return "desconocida";
}

export function configSupabase(): { url: string; llave: string; problema: string | null } {
  const url = urlSupabase(env("SUPABASE_URL", false));
  const llave = env("SUPABASE_SERVICE_ROLE_KEY", false);
  if (!url) return { url, llave, problema: "Falta la URL o el ID del proyecto de Supabase" };
  if (!/^https:\/\/[^/]+$/.test(url)) return { url, llave, problema: "La URL de Supabase no parece válida (debe ser https://xxxx.supabase.co o solo el ID)" };
  if (!llave) return { url, llave, problema: "Falta la llave de Supabase" };
  if (tipoLlave(llave) === "publica") return { url, llave, problema: "La llave de Supabase es la Publishable (pública); el robot necesita la Secret key" };
  return { url, llave, problema: null };
}

const hoyISO = (d: Date) => d.toISOString().slice(0, 10);
const masDias = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

// En modo prueba: solo lee (no escribe) para confirmar que la conexión y las tablas sirven.
async function revisarSupabase(cfg: ReturnType<typeof configSupabase>) {
  if (cfg.problema) { console.log(`Supabase: ⚠️ ${cfg.problema}`); return; }
  console.log(`Supabase: proyecto ${new URL(cfg.url).hostname} · llave ${tipoLlave(cfg.llave)}`);
  try {
    const lector = createClient(cfg.url, cfg.llave, { auth: { persistSession: false } });
    for (const tabla of ["destinos", "observaciones", "ofertas", "perfiles", "alertas", "avisos", "ejecuciones"]) {
      const { error, count } = await lector.from(tabla).select("*", { count: "exact" }).limit(1);
      const detalle = error ? [error.code, error.message, error.details, error.hint].filter(Boolean).join(" · ") || JSON.stringify(error) : "";
      console.log(`  tabla ${tabla}: ${error ? "⚠️ " + detalle : `ok (${count ?? 0} filas)`}`);
    }
  } catch (e) {
    console.log(`Supabase: ⚠️ no conecta (${(e as Error).message})`);
  }
}

export async function correr({ fetcher = fetch, ahora = new Date() }: { fetcher?: typeof fetch; ahora?: Date } = {}) {
  const prueba = process.env.MODO === "prueba";
  const token = env("TRAVELPAYOUTS_TOKEN");
  const marker = env("TRAVELPAYOUTS_MARKER", false);
  const sitio = (env("SITIO_URL", false) || "https://saldelarutina.vercel.app").replace(/\/$/, "");
  const meses = Number(env("MESES_ADELANTE", false) || 6);
  const cfg = configSupabase();
  if (!prueba && cfg.problema) throw new Error(cfg.problema);
  const db: SupabaseClient | null = prueba ? null : createClient(cfg.url, cfg.llave, { auth: { persistSession: false } });
  if (prueba) await revisarSupabase(cfg);

  const resumen = { consultas: 0, observaciones: 0, ofertas: 0, avisos: 0, errores: [] as string[] };
  let ejecucionId: number | null = null;
  if (db) {
    const { data } = await db.from("ejecuciones").insert({}).select("id").single();
    ejecucionId = data?.id ?? null;
  }

  try {
    // ---------- 1. Catálogo de ciudades ----------
    const op = { token, fetcher };
    const [cs, ps] = await Promise.all([ciudades(op), paises(op)]);
    const nombrePais = new Map(ps.map((p) => [p.code, p.name_translations?.es ?? p.name ?? p.code]));
    const ciudad = new Map(cs.map((c) => [c.code, { ciudad: c.name_translations?.es ?? c.name ?? c.code, pais_codigo: c.country_code }]));

    // ---------- 2. Tarifas ----------
    const its: Itinerario[] = [];
    for (const origen of ORIGENES) {
      for (const mes of mesesSiguientes(ahora, meses)) {
        try {
          const ts: TarifaTP[] = await tarifasDesde(origen, mes, op);
          resumen.consultas++;
          for (const t of ts) {
            const i = normalizar(t, ahora);
            if (i) its.push(i);
          }
        } catch (e) {
          resumen.errores.push(`${origen} ${mes}: ${(e as Error).message}`);
        }
      }
    }

    const destinosVistos = [...new Set(its.map((i) => i.destino))];
    const filasDestinos = destinosVistos.map((codigo) => {
      const c = ciudad.get(codigo);
      const pais_codigo = c?.pais_codigo ?? "";
      return { codigo, ciudad: c?.ciudad ?? codigo, pais: nombrePais.get(pais_codigo) ?? "", pais_codigo, region: regionDe(pais_codigo) };
    });
    const regionPor = new Map(filasDestinos.map((d) => [d.codigo, d.region]));
    const ciudadPor = new Map(filasDestinos.map((d) => [d.codigo, d.ciudad]));

    // ---------- 3. Historial ----------
    if (db) {
      if (filasDestinos.length) await db.from("destinos").upsert(filasDestinos, { onConflict: "codigo" });
      for (let i = 0; i < its.length; i += 500) {
        const lote = its.slice(i, i + 500).map((x) => ({
          origen: x.origen, destino: x.destino, salida: x.salida, regreso: x.regreso, precio_cents: x.precioCents,
          aerolinea: x.aerolinea, escalas: x.escalas, enlace: x.link ?? null, observado_en: ahora.toISOString(),
        }));
        const { error } = await db.from("observaciones").insert(lote);
        if (error) throw new Error(`Guardar observaciones: ${error.message}`);
      }
    }
    resumen.observaciones = its.length;

    // ---------- 4. Ofertas ----------
    const mejores = mejoresPorDestino(its);
    const historial = new Map<string, { dia: string; precio: number }[]>();
    if (db) {
      const desde = masDias(ahora, -30).toISOString();
      for (const origen of ORIGENES) {
        // Solo días anteriores a esta ejecución.
        const { data, error } = await db
          .from("observaciones")
          .select("origen,destino,salida,regreso,precio_cents,observado_en")
          .eq("origen", origen)
          .gte("observado_en", desde)
          .lt("observado_en", ahora.toISOString())
          .limit(50000);
        if (error) throw new Error(`Leer historial: ${error.message}`);
        for (const o of data ?? []) {
          const k = idOferta(o);
          const arr = historial.get(k) ?? [];
          arr.push({ dia: String(o.observado_en).slice(0, 10), precio: o.precio_cents });
          historial.set(k, arr);
        }
      }
    }

    const manuales = new Set<string>();
    if (db) {
      const { data } = await db.from("ofertas").select("id").eq("origen_dato", "manual");
      for (const r of data ?? []) manuales.add(r.id);
    }

    const filasOfertas = mejores
      .filter((m) => !manuales.has(idOferta(m)))
      .map((m) => {
        const id = idOferta(m);
        const obs = historial.get(id) ?? [];
        const minPorDia = new Map<string, number>();
        for (const o of obs) minPorDia.set(o.dia, Math.min(minPorDia.get(o.dia) ?? Infinity, o.precio));
        const ultimoPrevio = obs.length ? obs.reduce((a, b) => (a.dia > b.dia ? a : b)).precio : null;
        const ev = evaluarPrecio(m.precioCents, [...minPorDia.values()], ultimoPrevio);
        const salidaMenos1 = hoyISO(masDias(new Date(m.salida + "T00:00:00Z"), -1));
        const enDos = hoyISO(masDias(ahora, 2)); // caché de 2 a 7 días: si el robot no lo vuelve a ver, vence
        return {
          id, origen: m.origen, destino: m.destino, salida: m.salida, regreso: m.regreso,
          precio_cents: m.precioCents, precio_anterior_cents: ev.precioAnteriorCents, referencia_cents: ev.referenciaCents,
          dias_observados: ev.diasObservados, aerolinea: m.aerolinea, escalas: m.escalas,
          vendedor: "Aviasales", enlace: enlaceAfiliado(m.link, marker), origen_dato: "robot", estado: "publicada",
          revisado_en: ahora.toISOString(), vence_en: salidaMenos1 < enDos ? salidaMenos1 : enDos, actualizado_en: ahora.toISOString(),
        };
      });

    if (db && filasOfertas.length) {
      const { error } = await db.from("ofertas").upsert(filasOfertas, { onConflict: "id" });
      if (error) throw new Error(`Publicar ofertas: ${error.message}`);
    }
    resumen.ofertas = filasOfertas.length;

    // ---------- 5. Vencer ----------
    if (db) {
      await db.from("ofertas").update({ estado: "vencida", actualizado_en: ahora.toISOString() })
        .eq("estado", "publicada").lt("vence_en", hoyISO(ahora));
    }

    // ---------- 6. Avisos ----------
    if (db) resumen.avisos = await avisar(db, { ahora, sitio, prueba });

    if (prueba) {
      console.log(JSON.stringify({ ...resumen, muestra: filasOfertas.slice(0, 5) }, null, 2));
    }
  } catch (e) {
    resumen.errores.push((e as Error).message);
  } finally {
    if (db && ejecucionId) {
      await db.from("ejecuciones").update({
        termino_en: new Date().toISOString(), consultas: resumen.consultas, observaciones: resumen.observaciones,
        ofertas: resumen.ofertas, avisos: resumen.avisos, errores: resumen.errores.join("\n") || null,
      }).eq("id", ejecucionId);
    }
  }
  console.log(`Consultas ${resumen.consultas} · precios ${resumen.observaciones} · ofertas ${resumen.ofertas} · avisos ${resumen.avisos}`);
  if (resumen.errores.length) console.error("Errores:\n" + resumen.errores.join("\n"));
  return resumen;
}

async function avisar(db: SupabaseClient, { ahora, sitio, prueba }: { ahora: Date; sitio: string; prueba: boolean }) {
  const apiKey = env("RESEND_API_KEY", false);
  const de = env("CORREO_REMITENTE", false);
  if (!apiKey || !de) {
    console.log("Sin RESEND_API_KEY o CORREO_REMITENTE: no se mandan correos todavía.");
    return 0;
  }

  // Solo miembros con Premium vigente: se vuelve a comprobar justo antes de avisar.
  const { data: premium } = await db.from("perfiles").select("id").gt("premium_hasta", ahora.toISOString());
  const ids = (premium ?? []).map((p) => p.id);
  if (!ids.length) return 0;

  const { data: alertas } = await db.from("alertas").select("*").eq("activa", true).in("usuario_id", ids);
  if (!alertas?.length) return 0;

  const { data: ofertas } = await db.from("ofertas")
    .select("id,origen,destino,salida,regreso,precio_cents,estado,aerolinea,escalas,revisado_en,destinos(ciudad,region)")
    .eq("estado", "publicada");
  const lista: (OfertaParaAviso & { ciudad: string; aerolinea: string; escalas: number; revisado_en: string })[] = (ofertas ?? []).map((o) => {
    const d = o.destinos as unknown as { ciudad: string; region: string } | null;
    return { ...o, region: d?.region ?? "Otros", ciudad: d?.ciudad ?? o.destino } as never;
  });

  const { data: previos } = await db.from("avisos").select("alerta_id,precio_cents,enviado_en,clave")
    .in("alerta_id", alertas.map((a) => a.id)).gte("enviado_en", masDias(ahora, -2).toISOString());

  // Correo de cada usuario (Supabase Auth).
  const correos = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(`Usuarios: ${error.message}`);
    for (const u of data.users) if (u.email && u.email_confirmed_at) correos.set(u.id, u.email);
    if (data.users.length < 1000) break;
  }

  const porUsuario = new Map<string, { alerta: AlertaBD; oferta: (typeof lista)[number] }[]>();
  for (const a of alertas as AlertaBD[]) {
    // La oferta más barata que cumple por alerta (agrupa coincidencias simultáneas).
    const candidatas = lista.filter((o) => coincide(a, o) && debeAvisar(a, o, (previos ?? []) as AvisoPrevio[], ahora));
    if (!candidatas.length) continue;
    const top = candidatas.sort((x, y) => x.precio_cents - y.precio_cents).slice(0, 3);
    const arr = porUsuario.get(a.usuario_id) ?? [];
    for (const o of top) arr.push({ alerta: a, oferta: o });
    porUsuario.set(a.usuario_id, arr);
  }

  let enviados = 0;
  for (const [usuario, items] of porUsuario) {
    const para = correos.get(usuario);
    if (!para) continue;
    const filas = items.map(({ alerta, oferta }) => ({ alerta_id: alerta.id, oferta_id: oferta.id, precio_cents: oferta.precio_cents, canal: "correo", clave: claveAviso(alerta.id, oferta) }));
    if (prueba) { console.log(`Avisaría a ${usuario}: ${filas.length} ofertas`); continue; }
    // Registrar antes de enviar: si la tarea se repite, la clave única impide duplicados.
    const { data: nuevas, error } = await db.from("avisos").upsert(filas, { onConflict: "clave", ignoreDuplicates: true }).select("id,clave");
    if (error) throw new Error(`Registrar avisos: ${error.message}`);
    const claves = new Set((nuevas ?? []).map((n) => n.clave));
    const lineas: LineaAviso[] = items.filter(({ alerta, oferta }) => claves.has(claveAviso(alerta.id, oferta))).map(({ alerta, oferta }) => ({
      ciudad: oferta.ciudad, origen: oferta.origen, destino: oferta.destino, salida: oferta.salida, regreso: oferta.regreso,
      precioCents: oferta.precio_cents, presupuestoCents: alerta.presupuesto_cents, aerolinea: oferta.aerolinea, escalas: oferta.escalas,
      revisadoEn: oferta.revisado_en, url: `${sitio}/ofertas/${encodeURIComponent(oferta.id)}`,
    }));
    if (!lineas.length) continue;
    try {
      await enviar({ apiKey, de, para, lineas, urlAvisos: `${sitio}/alertas`, idempotencia: [...claves].sort().join("|").slice(0, 256) });
      enviados++;
    } catch (e) {
      // Si el correo falla, se borra el registro para reintentar en la próxima ejecución.
      await db.from("avisos").delete().in("clave", [...claves]);
      console.error(`Correo a ${usuario} falló: ${(e as Error).message}`);
    }
  }
  return enviados;
}

if (process.argv[1]?.endsWith("index.ts")) {
  correr().then((r) => process.exit(r.errores.length && r.consultas === 0 ? 1 : 0));
}
