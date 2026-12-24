/**
 * Los cinco contadores de la Carpeta virtual: total, Herramientas y Equipos,
 * Sistemas de Emergencia, IRO e ISOP. Con una carpeta abierta cuentan solo lo
 * de esa carpeta; si no, todo lo que dejan pasar los filtros. TypeScript puro.
 */

export type ModuloContado = "herramientas" | "emergencia" | "iro" | "isop";

/** Lo mínimo de una carpeta para contarla. */
export interface CarpetaContada {
  modulo: ModuloContado;
  key: string;
  label: string;
  cantidad: number;
}

export interface Contadores {
  total: number;
  herramientas: number;
  emergencia: number;
  iro: number;
  isop: number;
  /** El nombre de la carpeta a la que se limitan, o `null` si cuentan todo. */
  carpeta: string | null;
}

/**
 * IRO (Reglas de Oro) e ISOP (Seguridad Operativa) se guardan juntas y solo se
 * distinguen por el nombre de la plantilla.
 */
export const esIsop = (nombre: string | null | undefined): boolean =>
  /\bISOP\b/i.test(nombre ?? "") || /seguridad\s+operativa/i.test(nombre ?? "");

/** Identifica una carpeta entre todos los módulos. */
export const claveDeCarpeta = (c: Pick<CarpetaContada, "modulo" | "key">): string => `${c.modulo}|${c.key}`;

export function contar(carpetas: readonly CarpetaContada[], abierta: string | null): Contadores {
  // Si la carpeta abierta ya no está (cambió un filtro), se cuenta todo.
  const elegida = abierta ? carpetas.find((c) => claveDeCarpeta(c) === abierta) : undefined;
  const contadores: Contadores = {
    total: 0,
    herramientas: 0,
    emergencia: 0,
    iro: 0,
    isop: 0,
    carpeta: elegida?.label ?? null,
  };
  for (const c of elegida ? [elegida] : carpetas) {
    contadores[c.modulo] += c.cantidad;
    contadores.total += c.cantidad;
  }
  return contadores;
}
