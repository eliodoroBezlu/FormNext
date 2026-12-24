import type { Question } from "./Question";

/**
 * Control inteligente: una pregunta marcada «Obligatorio» en el constructor es
 * **crítica**. Si no cumple, hay que justificarla y el equipo no debe usarse.
 * Es la misma regla que aplica el servidor al terminar la inspección
 * (`inspection-herra-equipos/domain/control-inteligente.ts`).
 *
 * TypeScript puro.
 */

/** Los tipos de respuesta que dicen si algo cumple; un texto libre no. */
const TIPOS_EVALUABLES = new Set(["boolean", "si_no_na", "bien_mal", "bueno_malo_na", "operativo_mantenimiento"]);

const NO_CUMPLEN = new Set(["no", "false", "malo", "mal", "mantenimiento"]);

export const MENSAJE_JUSTIFICAR = "Justifique la observación (obligatorio)";

export const esPreguntaCritica = (pregunta: Pick<Question, "obligatorio" | "responseConfig">): boolean =>
  pregunta.obligatorio && TIPOS_EVALUABLES.has(pregunta.responseConfig.type);

/** Si la respuesta es No, Malo, Mal o Mantenimiento. «No aplica» no es una falla. */
export const noCumple = (valor: unknown): boolean =>
  (typeof valor === "string" || typeof valor === "boolean") && NO_CUMPLEN.has(String(valor).trim().toLowerCase());

/** Si falta explicar por qué no cumplió una pregunta crítica. */
export const faltaJustificar = (
  pregunta: Pick<Question, "obligatorio" | "responseConfig">,
  respuesta: { value?: unknown; observacion?: string } | undefined,
): boolean => esPreguntaCritica(pregunta) && noCumple(respuesta?.value) && !respuesta?.observacion?.trim();

interface FrecuenciaDePlantilla {
  unidad: string;
  valorPersonalizado?: number;
  activa: boolean;
}

/** «mensual», «cada 45 días»…; `null` si el formulario no tiene frecuencia. */
export function nombreDeFrecuencia(frecuencia: FrecuenciaDePlantilla | undefined): string | null {
  if (!frecuencia?.activa) return null;
  if (frecuencia.unidad !== "personalizada") return frecuencia.unidad;
  return frecuencia.valorPersonalizado ? `cada ${frecuencia.valorPersonalizado} días` : null;
}
