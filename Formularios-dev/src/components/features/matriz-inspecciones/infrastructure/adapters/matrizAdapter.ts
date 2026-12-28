import { guardarMatriz, obtenerMatriz } from "@/lib/actions/matriz-inspecciones-actions";

/** Adaptador de las Server Actions de la matriz de inspecciones. */
export const matrizAdapter = { obtener: obtenerMatriz, guardar: guardarMatriz };
