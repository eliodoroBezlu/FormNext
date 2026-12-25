import {
  cambiarEstadoDeEquipo,
  obtenerCambiosDeEstado,
  obtenerEquiposFueraDeUso,
} from "@/lib/actions/estado-equipos-actions";

/** Adaptador de las Server Actions del estado de los equipos. */
export const estadoEquiposAdapter = {
  cambiar: cambiarEstadoDeEquipo,
  historial: obtenerCambiosDeEstado,
  fueraDeUso: obtenerEquiposFueraDeUso,
};
