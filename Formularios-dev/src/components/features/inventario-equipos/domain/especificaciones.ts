/**
 * Las características de un equipo en pantalla: cuáles pide su tipo, cómo se
 * validan al cargarlas y cómo se muestran.
 *
 * **Misma regla que el backend** (`equipos/domain/especificaciones.ts`):
 * número («3,5»), sí/no, fecha, opción de una lista, obligatorio. El backend
 * revisa igual; aquí es para avisar antes de enviar.
 *
 * TypeScript «borrable» (sin imports en tiempo de ejecución): sus pruebas
 * corren con `yarn test`.
 */
import type { CampoEspecificacion, ConfigTipoEquipo } from "./models/Equipo";

/** Las que se piden (no obsoletas), en su orden. */
export const caracteristicasVigentes = (config?: ConfigTipoEquipo | null): CampoEspecificacion[] =>
  [...(config?.campos ?? [])]
    .filter((c) => !c.obsoleto)
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));

/** «Voltaje (V)». */
export const etiquetaCaracteristica = (c: Pick<CampoEspecificacion, "label" | "unidad">): string =>
  c.unidad?.trim() ? `${c.label} (${c.unidad.trim()})` : c.label;

/** «3,5» → 3.5; «1.234,5» → 1234.5. `undefined` si no es un número. */
export function aNumero(valor: string): number | undefined {
  let t = String(valor ?? "").trim().replace(/\s/g, "");
  if (!t) return undefined;
  if (t.includes(",") && t.includes(".")) {
    t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  } else {
    t = t.replace(",", ".");
  }
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : undefined;
}

const fechaValida = (t: string): boolean => {
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const f = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return f.getUTCDate() === Number(m[3]) && f.getUTCMonth() === Number(m[2]) - 1;
};

/** Para las reglas de RHF: `true` o el mensaje del problema. */
export function validarCaracteristica(c: CampoEspecificacion, valor: unknown): true | string {
  const t = String(valor ?? "").trim();
  if (!t) return c.required && !c.obsoleto ? `Falta: ${c.label}.` : true;
  if (c.type === "number") {
    const n = aNumero(t);
    if (n === undefined) return `«${c.label}» tiene que ser un número.`;
    if (typeof c.min === "number" && n < c.min) return `«${c.label}» no puede ser menor que ${c.min}.`;
    if (typeof c.max === "number" && n > c.max) return `«${c.label}» no puede ser mayor que ${c.max}.`;
  }
  if (c.type === "date" && !fechaValida(t)) return `«${c.label}» no es una fecha válida.`;
  if (c.type === "boolean" && t !== "true" && t !== "false") return `Elija Sí o No en «${c.label}».`;
  if (c.type === "select" && (c.options?.length ?? 0) > 0 && !c.options!.includes(t)) {
    return `«${t}» no es una opción de «${c.label}».`;
  }
  return true;
}

/** Un valor guardado, para leerlo: «Sí», «31/12/2026», «220 V». */
export function textoDeCaracteristica(c: CampoEspecificacion | undefined, v: unknown): string {
  if (v === undefined || v === null || v === "") return "—";
  if (v === true || v === "true") return "Sí";
  if (v === false || v === "false") return "No";
  const t = String(v);
  const fecha = c?.type === "date" ? t.match(/^(\d{4})-(\d{2})-(\d{2})$/) : null;
  const base = fecha ? `${fecha[3]}/${fecha[2]}/${fecha[1]}` : t;
  return c?.unidad?.trim() ? `${base} ${c.unidad.trim()}` : base;
}

export interface DatoTecnico {
  clave: string;
  etiqueta: string;
  valor: string;
  /** El tipo ya no la pide (o nunca la declaró). */
  obsoleta: boolean;
}

/**
 * Los datos técnicos de un equipo para leerlos: primero los vigentes de su
 * tipo, en orden; después los que tiene guardados y el tipo ya no pide.
 */
export function datosTecnicos(
  especificaciones: Record<string, unknown> | undefined,
  config?: ConfigTipoEquipo | null,
): DatoTecnico[] {
  const valores = especificaciones ?? {};
  const vigentes = caracteristicasVigentes(config);
  const porClave = new Map((config?.campos ?? []).map((c) => [c.name, c]));
  const filas: DatoTecnico[] = vigentes
    .filter((c) => valores[c.name] !== undefined && valores[c.name] !== "")
    .map((c) => ({
      clave: c.name,
      etiqueta: c.label,
      valor: textoDeCaracteristica(c, valores[c.name]),
      obsoleta: false,
    }));
  const mostradas = new Set(filas.map((f) => f.clave));
  for (const [clave, v] of Object.entries(valores)) {
    if (mostradas.has(clave) || v === undefined || v === "") continue;
    const c = porClave.get(clave);
    filas.push({ clave, etiqueta: c?.label ?? clave, valor: textoDeCaracteristica(c, v), obsoleta: true });
  }
  return filas;
}
