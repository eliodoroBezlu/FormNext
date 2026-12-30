import { guardarTextos, obtenerTextos, obtenerTextosConHistorial } from "@/lib/actions/textos-actions";

/** Adaptador de las Server Actions de los textos editables. */
export const textosAdapter = {
  obtener: obtenerTextos,
  conHistorial: obtenerTextosConHistorial,
  guardar: guardarTextos,
};
