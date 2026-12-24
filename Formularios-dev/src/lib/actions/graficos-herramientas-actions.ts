"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type {
  FilaDeDetalle,
  GraficosHerramientas,
  HistorialDeHerramienta,
} from "@/components/features/graficos-herramientas/domain/models/graficos";
import type { AvisoDeEquipo } from "@/components/features/dashboard/domain/models/avisos";

type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };

async function pedir<T>(ruta: string, porDefecto: string): Promise<Resultado<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${ruta}`, { headers: await getAuthHeaders(), cache: "no-store" });
    return { ok: true, datos: await handleApiResponse<T>(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, porDefecto) };
  }
}

export async function obtenerGraficosHerramientas(consulta: string): Promise<Resultado<GraficosHerramientas>> {
  return pedir(`/graficos-herramientas?${consulta}`, "No se pudieron cargar los gráficos.");
}

export async function obtenerDetalleDeArea(consulta: string): Promise<Resultado<FilaDeDetalle[]>> {
  return pedir(`/graficos-herramientas/detalle?${consulta}`, "No se pudo cargar el detalle del área.");
}

export async function obtenerHistorialDeHerramienta(id: string): Promise<Resultado<HistorialDeHerramienta>> {
  return pedir(`/graficos-herramientas/equipos/${encodeURIComponent(id)}`, "No se pudo cargar el historial.");
}

/** Los equipos que quedaron inoperativos en los últimos días, para la campana. */
export async function obtenerAvisosDeEquipos(area?: string): Promise<Resultado<AvisoDeEquipo[]>> {
  const consulta = area ? `?${new URLSearchParams({ area })}` : "";
  return pedir(`/avisos-equipos${consulta}`, "No se pudieron cargar los avisos.");
}
