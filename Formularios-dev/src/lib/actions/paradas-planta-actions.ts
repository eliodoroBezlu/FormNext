"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type { FrecuenciaDeEquipo } from "@/lib/inventario/estadoEquipo";
import type { ParadaPlanta, ResumenFrecuencia } from "@/components/features/paradas-planta/domain/models/paradaPlanta";

export interface MesActualParada {
  anio: number;
  mes: number;
  esMesDeParada: boolean;
}

type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };

async function pedir<T>(ruta: string, init: RequestInit, porDefecto: string): Promise<Resultado<T>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/paradas-planta${ruta}`, {
      ...init,
      headers,
      cache: "no-store",
    });
    return { ok: true, datos: await handleApiResponse<T>(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, porDefecto) };
  }
}

export async function listarParadasPlanta(): Promise<Resultado<ParadaPlanta[]>> {
  return pedir("", { method: "GET" }, "No se pudieron cargar las paradas de planta.");
}

/** Si el mes actual (en Bolivia) es de parada: los equipos de «Parada de planta» se inspeccionan. */
export async function obtenerMesActualParada(): Promise<Resultado<MesActualParada>> {
  return pedir("/mes-actual", { method: "GET" }, "No se pudo consultar el calendario de paradas.");
}

export async function crearParadaPlanta(datos: {
  anio: number;
  mes: number;
  nota?: string;
}): Promise<Resultado<ParadaPlanta>> {
  return pedir("", { method: "POST", body: JSON.stringify(datos) }, "No se pudo anotar la parada de planta.");
}

export async function eliminarParadaPlanta(id: string): Promise<Resultado<{ ok: boolean }>> {
  return pedir(`/${encodeURIComponent(id)}`, { method: "DELETE" }, "No se pudo quitar la parada de planta.");
}

/** Si al elegir el equipo se pregunta cada cuánto se inspecciona. */
export async function obtenerAjusteFrecuencia(): Promise<Resultado<{ preguntarFrecuencia: boolean }>> {
  return pedir("/frecuencia/ajuste", { method: "GET" }, "No se pudo consultar el ajuste de frecuencia.");
}

/** El ajuste y cuántas herramientas tienen ya su frecuencia (administración). */
export async function obtenerResumenFrecuencia(): Promise<Resultado<ResumenFrecuencia>> {
  return pedir("/frecuencia/resumen", { method: "GET" }, "No se pudo cargar el avance de las frecuencias.");
}

export async function cambiarAjusteFrecuencia(preguntarFrecuencia: boolean): Promise<Resultado<ResumenFrecuencia>> {
  return pedir(
    "/frecuencia/ajuste",
    { method: "PUT", body: JSON.stringify({ preguntarFrecuencia }) },
    "No se pudo cambiar el ajuste.",
  );
}

/** Guarda la frecuencia de cada equipo; el servidor respeta la que ya tuviera. */
export async function responderFrecuencias(
  respuestas: { equipoId: string; frecuencia: FrecuenciaDeEquipo }[],
): Promise<Resultado<{ guardadas: number }>> {
  return pedir(
    "/frecuencia/respuestas",
    { method: "POST", body: JSON.stringify({ respuestas }) },
    "No se pudo guardar la frecuencia.",
  );
}
