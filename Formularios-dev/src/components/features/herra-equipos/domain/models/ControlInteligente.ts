import type { FormFeatureConfig } from "./Config";
import type { Question } from "./Question";
import type { Section } from "./Section";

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

/** Cuántas de las preguntas que dicen si algo cumple son críticas. */
export type AlcanceDeCriticas = "todas" | "algunas" | "ninguna";

export function alcanceDeCriticas(secciones: Pick<Section, "questions" | "subsections">[]): AlcanceDeCriticas {
  const evaluables = (lista: Pick<Section, "questions" | "subsections">[]): Question[] =>
    lista.flatMap((s) => [
      ...(s.questions ?? []).filter((p) => TIPOS_EVALUABLES.has(p.responseConfig.type)),
      ...evaluables(s.subsections ?? []),
    ]);
  const preguntas = evaluables(secciones);
  const criticas = preguntas.filter(esPreguntaCritica).length;
  if (criticas === 0) return "ninguna";
  return criticas === preguntas.length ? "todas" : "algunas";
}

/** El formato termina en Apto / Mantenimiento / Rechazado, y eso decide el estado del equipo. */
export const decideLaConclusion = (config: Pick<FormFeatureConfig, "outOfService"> | null): boolean =>
  config?.outOfService?.enabled === true &&
  (config.outOfService.footer?.fields ?? []).some(
    (c) => c.fieldName === "outOfService.status" && c.responseType === "AP-MAN-RECH",
  );

/** El aviso al comienzo de las preguntas; `null` si ninguna es crítica. */
export function avisoDeCriticas(alcance: AlcanceDeCriticas, porConclusion: boolean): string | null {
  if (alcance === "ninguna") return null;
  const cuales = alcance === "todas" ? "Todas las preguntas son críticas" : "Preguntas con la etiqueta «Crítica»";
  return porConclusion
    ? `${cuales}: si una no cumple, explique por qué. La conclusión decide si el equipo puede usarse.`
    : `${cuales}: si una no cumple, el equipo no debe usarse.`;
}

/** Lo que dice la pregunta crítica que no cumplió. */
export const avisoDeFalla = (porConclusion: boolean): string =>
  porConclusion
    ? "No cumple. Explique por qué en la observación; la conclusión decide si el equipo puede usarse."
    : "No cumple: el equipo no debe usarse. Explique por qué en la observación.";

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
