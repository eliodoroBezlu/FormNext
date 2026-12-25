/**
 * Estados de un equipo del inventario y si se inspecciona. Misma regla que el
 * backend (`equipos/domain/estado-equipo.ts`):
 *
 * - **Operativo** (o sin estado): se inspecciona.
 * - **Inoperativo**, **Mantenimiento** y **De Baja**: no se puede usar, no se
 *   inspecciona y no cuenta como pendiente.
 * - **Parada de planta**: solo se inspecciona —y ahí sin excepción— en un mes
 *   marcado como parada de planta (Configuración → Paradas de planta).
 *
 * Aparte del estado, a cada herramienta se le pregunta una vez su frecuencia:
 * la de **parada de planta** se comporta como ese estado aunque esté Operativa.
 *
 * TypeScript puro: lo usan el inventario y el selector de equipos.
 */

/**
 * Lo que se elige al cargar un equipo nuevo. Los demás no: «Mantenimiento» lo
 * ponen una inspección o «Cambiar estado», y «Parada de planta» se dice en la
 * frecuencia de inspección.
 */
export const ESTADOS_AL_CARGAR = ["Operativo", "Inoperativo", "De Baja"] as const;

/** Cada cuánto se inspecciona, según se respondió una vez por herramienta. */
export const FRECUENCIAS_DE_INSPECCION = ["cotidiano", "parada-de-planta"] as const;
export type FrecuenciaDeEquipo = (typeof FRECUENCIAS_DE_INSPECCION)[number];

export const ETIQUETA_DE_FRECUENCIA: Record<FrecuenciaDeEquipo, string> = {
  cotidiano: "Uso continuo",
  "parada-de-planta": "Solo en parada de planta",
};

export type ClaseDeEstado = "operativo" | "inoperativo" | "mantenimiento" | "de-baja" | "parada-de-planta";

const sinTildes = (t: string): string =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

/** La clase del estado tal como esté escrito; uno desconocido cuenta como inoperativo. */
export function claseDeEstado(estado: string | null | undefined): ClaseDeEstado {
  const e = sinTildes(estado ?? "");
  if (!e || e === "operativo") return "operativo";
  if (e === "mantenimiento" || e === "en mantenimiento") return "mantenimiento";
  if (e === "de baja" || e === "dado de baja" || e === "baja") return "de-baja";
  if (e === "parada de planta" || e === "parada") return "parada-de-planta";
  return "inoperativo";
}

/** Si el equipo se inspecciona en un mes (y si ese mes es de parada de planta). */
export function seInspecciona(
  estado: string | null | undefined,
  esMesDeParada = false,
  frecuencia?: string | null,
): boolean {
  const clase = claseDeEstado(estado);
  if (clase === "parada-de-planta") return esMesDeParada;
  if (clase !== "operativo") return false;
  return frecuencia !== "parada-de-planta" || esMesDeParada;
}

/** Si ya se sabe cada cuánto se inspecciona (no hay que preguntarlo). */
export function tieneFrecuenciaDefinida(
  estado: string | null | undefined,
  frecuencia: string | null | undefined,
): boolean {
  return (
    FRECUENCIAS_DE_INSPECCION.includes(frecuencia as FrecuenciaDeEquipo) || claseDeEstado(estado) === "parada-de-planta"
  );
}

/** Color del chip de estado (paleta de MUI). */
export const COLOR_DE_ESTADO: Record<ClaseDeEstado, "success" | "warning" | "error" | "default" | "info"> = {
  operativo: "success",
  mantenimiento: "warning",
  inoperativo: "error",
  "de-baja": "default",
  "parada-de-planta": "info",
};
