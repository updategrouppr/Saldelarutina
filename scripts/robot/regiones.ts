// Región de cada país (código ISO de 2 letras) para los filtros de la web.

const CARIBE = ["DO", "JM", "BS", "BB", "TT", "AG", "AW", "CW", "SX", "MF", "BL", "KN", "LC", "VC", "GD", "DM", "KY", "TC", "VG", "VI", "GP", "MQ", "HT", "CU", "BQ", "AI", "MS"];
const LATAM = ["MX", "GT", "BZ", "SV", "HN", "NI", "CR", "PA", "CO", "VE", "EC", "PE", "BO", "CL", "AR", "UY", "PY", "BR", "GY", "SR", "GF"];
const EUROPA = ["ES", "PT", "FR", "IT", "DE", "GB", "IE", "NL", "BE", "LU", "CH", "AT", "DK", "SE", "NO", "FI", "IS", "PL", "CZ", "SK", "HU", "RO", "BG", "GR", "HR", "SI", "RS", "BA", "ME", "MK", "AL", "MT", "CY", "EE", "LV", "LT", "TR"];

export const REGIONES = ["Estados Unidos", "Caribe", "Latinoamérica", "Europa", "Canadá", "Otros"] as const;
export type Region = (typeof REGIONES)[number];

export function regionDe(paisCodigo: string): Region {
  const p = paisCodigo.toUpperCase();
  if (p === "US") return "Estados Unidos";
  if (p === "CA") return "Canadá";
  if (CARIBE.includes(p)) return "Caribe";
  if (LATAM.includes(p)) return "Latinoamérica";
  if (EUROPA.includes(p)) return "Europa";
  return "Otros";
}
