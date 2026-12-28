"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type { Matriz, MatrizParaGuardar } from "@/components/features/matriz-inspecciones/domain/models/matriz";

type Resultado = { ok: true; datos: Matriz } | { ok: false; error: string };

async function pedir(init: RequestInit, porDefecto: string): Promise<Resultado> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/matriz-inspecciones`, { ...init, headers, cache: "no-store" });
    return { ok: true, datos: await handleApiResponse<Matriz>(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, porDefecto) };
  }
}

export async function obtenerMatriz(): Promise<Resultado> {
  return pedir({ method: "GET" }, "No se pudo cargar la matriz.");
}

export async function guardarMatriz(matriz: MatrizParaGuardar): Promise<Resultado> {
  return pedir({ method: "PUT", body: JSON.stringify(matriz) }, "No se pudo guardar la matriz. Intente de nuevo.");
}
