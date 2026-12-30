"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type {
  ClaveDeTexto,
  TextoConHistorial,
  TextosCambiados,
} from "@/components/features/textos/domain/models/textos";

type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };

async function pedir<T>(ruta: string, porDefecto: string, init: RequestInit = {}): Promise<Resultado<T>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/textos-editables${ruta}`, { ...init, headers, cache: "no-store" });
    return { ok: true, datos: await handleApiResponse<T>(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, porDefecto) };
  }
}

export async function obtenerTextos(): Promise<Resultado<TextosCambiados>> {
  return pedir("", "No se pudieron cargar los textos.");
}

export async function obtenerTextosConHistorial(): Promise<Resultado<TextoConHistorial[]>> {
  return pedir("/historial", "No se pudieron cargar los textos.");
}

export async function guardarTextos(
  cambios: { clave: ClaveDeTexto; texto: string }[],
): Promise<Resultado<TextoConHistorial[]>> {
  return pedir("", "No se pudieron guardar los textos. Intente de nuevo.", {
    method: "PUT",
    body: JSON.stringify({ cambios }),
  });
}
