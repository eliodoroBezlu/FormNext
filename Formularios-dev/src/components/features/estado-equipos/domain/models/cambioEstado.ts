/**
 * Cambiar el estado de un equipo con su porqué. Las mismas opciones que el
 * backend (`equipos/domain/cambio-estado.ts`). TypeScript puro.
 */

/** «Parada de planta» no está: es una frecuencia de inspección, no un estado. */
export const ESTADOS_ELEGIBLES = ["Operativo", "Mantenimiento", "Inoperativo", "De Baja"] as const;
export type EstadoElegible = (typeof ESTADOS_ELEGIBLES)[number];

export type MotivoDeCambio =
  | "Reparado"
  | "Certificación renovada"
  | "Entró a mantenimiento"
  | "Dañado"
  | "Otro";

/** Los motivos que tienen sentido para cada estado. */
export const MOTIVOS_DE: Record<EstadoElegible, readonly MotivoDeCambio[]> = {
  Operativo: ["Reparado", "Certificación renovada", "Otro"],
  Mantenimiento: ["Entró a mantenimiento", "Dañado", "Otro"],
  Inoperativo: ["Dañado", "Otro"],
  "De Baja": ["Dañado", "Otro"],
};

export interface CambioDeEstado {
  _id: string;
  antes: string;
  despues: string;
  motivo: string;
  detalle?: string;
  origen: "persona" | "inspeccion" | "excel";
  usuario: string;
  inspeccion_id?: string;
  fecha: string;
}

export interface PedidoDeCambio {
  estado: EstadoElegible;
  motivo: MotivoDeCambio;
  detalle?: string;
}

export interface EquipoFueraDeUso {
  id: string;
  codigo: string;
  descripcion?: string;
  area: string;
  estado: string;
  /** `null` si el cambio es anterior a que se guardara el historial. */
  desde: string | null;
  motivo: string | null;
}

/** Qué falta para poder guardar; `null` si está completo. */
export function faltaEnElPedido(p: {
  estado: EstadoElegible | "";
  motivo: MotivoDeCambio | "";
  detalle: string;
}): string | null {
  if (!p.estado) return "Elija el estado nuevo.";
  if (!p.motivo) return "Elija el motivo.";
  if (p.motivo === "Otro" && !p.detalle.trim()) return "Escriba el motivo del cambio.";
  return null;
}
