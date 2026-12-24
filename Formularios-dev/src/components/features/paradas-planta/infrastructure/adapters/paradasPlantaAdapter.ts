import {
  cambiarAjusteFrecuencia,
  crearParadaPlanta,
  eliminarParadaPlanta,
  listarParadasPlanta,
  obtenerResumenFrecuencia,
} from "@/lib/actions/paradas-planta-actions";

/** Adaptador de las Server Actions del calendario de paradas de planta. */
export const paradasPlantaAdapter = {
  listar: listarParadasPlanta,
  crear: crearParadaPlanta,
  eliminar: eliminarParadaPlanta,
  resumenFrecuencia: obtenerResumenFrecuencia,
  cambiarAjusteFrecuencia,
};
