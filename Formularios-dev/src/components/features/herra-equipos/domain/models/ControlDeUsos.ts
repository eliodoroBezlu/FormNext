/**
 * Control de usos de una plantilla: «cada N inspecciones de esta plantilla, el
 * equipo exige la plantilla siguiente». Los tecles: 6 pre-usos (F24) y luego
 * la frecuente (F25), que vuelve a poner la cuenta en cero.
 *
 * Es la misma regla que valida el backend
 * (`template-herra-equipos/domain/control-de-usos.ts`).
 */
export interface ControlDeUsos {
  activo: boolean;
  usos: number;
  plantillaSiguiente: string;
}

export const USOS_MAXIMOS = 100;

/** El problema de la regla, o `null` si está bien. */
export function problemaDeControlDeUsos(control: ControlDeUsos | undefined, codigoPropio: string): string | null {
  if (!control?.activo) return null;
  if (!Number.isInteger(control.usos) || control.usos < 1 || control.usos > USOS_MAXIMOS) {
    return `Indique un número entero de usos entre 1 y ${USOS_MAXIMOS}.`;
  }
  const siguiente = control.plantillaSiguiente?.trim();
  if (!siguiente) return "Elija la plantilla que se exige al completar los usos.";
  if (siguiente === codigoPropio.trim()) return "La plantilla siguiente no puede ser esta misma.";
  return null;
}
