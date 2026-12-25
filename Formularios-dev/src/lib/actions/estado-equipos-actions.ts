"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type {
  CambioDeEstado,
  EquipoFueraDeUso,
  PedidoDeCambio,
} from "@/components/features/estado-equipos/domain/models/cambioEstado";

type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };

async function pedir<T>(ruta: string, porDefecto: string, init: RequestInit = {}): Promise<Resultado<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}/equipos${ruta}`, {
      ...init,
      headers: await getAuthHeaders(),
      cache: "no-store",
    });
    return { ok: true, datos: await handleApiResponse<T>(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, porDefecto) };
  }
}

export async function cambiarEstadoDeEquipo(id: string, pedido: PedidoDeCambio): Promise<Resultado<CambioDeEstado>> {
  return pedir(`/${encodeURIComponent(id)}/estado`, "No se pudo cambiar el estado.", {
    method: "POST",
    body: JSON.stringify(pedido),
  });
}

export async function obtenerCambiosDeEstado(id: string): Promise<Resultado<CambioDeEstado[]>> {
  return pedir(`/${encodeURIComponent(id)}/estados`, "No se pudo cargar el historial de estados.");
}

/** Los que hoy no se pueden usar. A un supervisor el servidor le da los de su área. */
export async function obtenerEquiposFueraDeUso(): Promise<Resultado<EquipoFueraDeUso[]>> {
  return pedir("/fuera-de-uso", "No se pudieron cargar los equipos.");
}
