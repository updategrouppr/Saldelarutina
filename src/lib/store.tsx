"use client";

// Estado de DEMOSTRACIÓN guardado en el navegador (localStorage).
// En V2 esto pasa a cuentas reales con base de datos (Supabase) y Stripe.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { OFERTAS_DEMO, type Oferta, type Region } from "./data";
import { CRUCEROS_DEMO, type Crucero } from "./cruceros";

export type Alerta = {
  id: string;
  origen: string;
  region: Region | "Cualquier lugar";
  mes: number | null; // 1-12, null = cualquier mes
  presupuestoCents: number; // por persona, comparación estricta "menos de"
  activa: boolean;
  creadaEn: string;
};

export type Perfil = {
  origen: string;
  frecuencia: "inmediata" | "diaria";
  premium: boolean;
  renovacion: "activa" | "cancelada";
};

type Estado = {
  ofertasPropias: Oferta[];
  crucerosPropios: Crucero[];
  guardados: string[];
  alertas: Alerta[];
  perfil: Perfil;
};

const INICIAL: Estado = {
  ofertasPropias: [],
  crucerosPropios: [],
  guardados: [],
  alertas: [],
  perfil: { origen: "SJU", frecuencia: "diaria", premium: false, renovacion: "activa" },
};

const CLAVE = "sdlr-demo-v1";

type Ctx = Estado & {
  listo: boolean;
  remotoListo: boolean;
  ofertas: Oferta[];
  publicadas: Oferta[];
  cruceros: Crucero[];
  crucerosPublicados: Crucero[];
  guardarCrucero: (c: Crucero) => void;
  borrarCrucero: (id: string) => void;
  alternarGuardado: (id: string) => void;
  crearAlerta: (a: Omit<Alerta, "id" | "creadaEn" | "activa">) => void;
  alternarAlerta: (id: string) => void;
  borrarAlerta: (id: string) => void;
  actualizarPerfil: (p: Partial<Perfil>) => void;
  guardarOferta: (o: Oferta) => void;
  borrarOferta: (id: string) => void;
  reiniciar: () => void;
};

const C = createContext<Ctx | null>(null);

function nuevoId() {
  return Math.random().toString(36).slice(2, 10);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>(INICIAL);
  const [listo, setListo] = useState(false);
  const [remotas, setRemotas] = useState<Oferta[] | null>(null);
  const [crucerosRemotos, setCrucerosRemotos] = useState<Crucero[] | null>(null);
  const [pendientes, setPendientes] = useState(2); // pedidos remotos que faltan
  const remotoListo = pendientes <= 0;

  // Cruceros cargados en Supabase. Si no hay, se quedan los ejemplos.
  useEffect(() => {
    fetch("/api/cruceros", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { fuente: string; cruceros: Crucero[] } | null) => {
        if (j?.fuente === "supabase" && j.cruceros.length) setCrucerosRemotos(j.cruceros);
      })
      .catch(() => {})
      .finally(() => setPendientes((n) => n - 1));
  }, []);

  // Ofertas reales del robot (Supabase). Si no hay, se quedan los ejemplos.
  // Se vuelven a pedir al regresar a la pestaña y cada 10 minutos, para ver lo nuevo sin recargar.
  useEffect(() => {
    let primera = true;
    const traer = () =>
      fetch("/api/ofertas", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { fuente: string; ofertas: Oferta[] } | null) => {
          if (j?.fuente === "supabase" && j.ofertas.length) setRemotas(j.ofertas);
        })
        .catch(() => {})
        .finally(() => {
          if (primera) setPendientes((n) => n - 1);
          primera = false;
        });
    traer();
    const alVolver = () => {
      if (document.visibilityState === "visible") traer();
    };
    document.addEventListener("visibilitychange", alVolver);
    const reloj = setInterval(alVolver, 10 * 60 * 1000);
    return () => {
      document.removeEventListener("visibilitychange", alVolver);
      clearInterval(reloj);
    };
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CLAVE);
      if (raw) setEstado({ ...INICIAL, ...JSON.parse(raw) });
    } catch {
      /* datos corruptos: empezar de cero */
    }
    setListo(true);
  }, []);

  useEffect(() => {
    if (listo) localStorage.setItem(CLAVE, JSON.stringify(estado));
  }, [estado, listo]);

  const ofertas = useMemo(() => {
    const propias = new Map(estado.ofertasPropias.map((o) => [o.id, o]));
    const base = (remotas ?? OFERTAS_DEMO).filter((o) => !propias.has(o.id));
    return [...estado.ofertasPropias, ...base];
  }, [estado.ofertasPropias, remotas]);

  const publicadas = useMemo(
    () => ofertas.filter((o) => o.estado === "publicada").sort((a, b) => a.precioCents - b.precioCents),
    [ofertas],
  );

  const cruceros = useMemo(() => {
    const propios = new Map(estado.crucerosPropios.map((c) => [c.id, c]));
    const base = (crucerosRemotos ?? CRUCEROS_DEMO).filter((c) => !propios.has(c.id));
    return [...estado.crucerosPropios, ...base];
  }, [estado.crucerosPropios, crucerosRemotos]);

  const crucerosPublicados = useMemo(
    () => cruceros.filter((c) => c.estado === "publicado").sort((a, b) => a.salida.localeCompare(b.salida)),
    [cruceros],
  );

  const guardarCrucero = useCallback((c: Crucero) => {
    setEstado((e) => ({ ...e, crucerosPropios: [c, ...e.crucerosPropios.filter((x) => x.id !== c.id)] }));
  }, []);

  const borrarCrucero = useCallback((id: string) => {
    setEstado((e) => ({ ...e, crucerosPropios: e.crucerosPropios.filter((x) => x.id !== id) }));
  }, []);

  const alternarGuardado = useCallback((id: string) => {
    setEstado((e) => ({
      ...e,
      guardados: e.guardados.includes(id) ? e.guardados.filter((g) => g !== id) : [...e.guardados, id],
    }));
  }, []);

  const crearAlerta: Ctx["crearAlerta"] = useCallback((a) => {
    setEstado((e) => ({
      ...e,
      alertas: [...e.alertas, { ...a, id: nuevoId(), activa: true, creadaEn: new Date().toISOString() }],
    }));
  }, []);

  const alternarAlerta = useCallback((id: string) => {
    setEstado((e) => ({ ...e, alertas: e.alertas.map((a) => (a.id === id ? { ...a, activa: !a.activa } : a)) }));
  }, []);

  const borrarAlerta = useCallback((id: string) => {
    setEstado((e) => ({ ...e, alertas: e.alertas.filter((a) => a.id !== id) }));
  }, []);

  const actualizarPerfil = useCallback((p: Partial<Perfil>) => {
    setEstado((e) => ({ ...e, perfil: { ...e.perfil, ...p } }));
  }, []);

  const guardarOferta = useCallback((o: Oferta) => {
    setEstado((e) => ({ ...e, ofertasPropias: [o, ...e.ofertasPropias.filter((x) => x.id !== o.id)] }));
  }, []);

  const borrarOferta = useCallback((id: string) => {
    setEstado((e) => ({ ...e, ofertasPropias: e.ofertasPropias.filter((x) => x.id !== id) }));
  }, []);

  const reiniciar = useCallback(() => setEstado(INICIAL), []);

  const valor: Ctx = {
    ...estado,
    listo,
    remotoListo,
    ofertas,
    publicadas,
    cruceros,
    crucerosPublicados,
    guardarCrucero,
    borrarCrucero,
    alternarGuardado,
    crearAlerta,
    alternarAlerta,
    borrarAlerta,
    actualizarPerfil,
    guardarOferta,
    borrarOferta,
    reiniciar,
  };

  return <C.Provider value={valor}>{children}</C.Provider>;
}

export function useStore(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error("useStore fuera de StoreProvider");
  return v;
}

/** ¿Esta oferta cumple la alerta? "Menos de" es comparación estricta. */
export function coincide(a: Alerta, o: Oferta): boolean {
  if (o.estado !== "publicada") return false;
  if (a.origen !== o.origen) return false;
  if (a.region !== "Cualquier lugar" && a.region !== o.region) return false;
  if (a.mes && Number(o.salida.slice(5, 7)) !== a.mes) return false;
  return o.precioCents < a.presupuestoCents;
}
