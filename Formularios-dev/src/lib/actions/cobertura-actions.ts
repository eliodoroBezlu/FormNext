"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type { RespuestaCobertura } from "@/components/features/dashboard/domain/models/cobertura";

/** Cobertura mensual de una plantilla en un área (tarjeta de pendientes de la Carpeta virtual). */
export async function obtenerCobertura(consulta: {
  templateCode: string;
  area: string;
  anio: number;
  mes: number;
}): Promise<{ ok: true; cobertura: RespuestaCobertura } | { ok: false; error: string }> {
  try {
    const headers = await getAuthHeaders();
    const params = new URLSearchParams({
      templateCode: consulta.templateCode,
      area: consulta.area,
      anio: String(consulta.anio),
      mes: String(consulta.mes),
    });
    const response = await fetch(`${API_BASE_URL}/cobertura-inspecciones?${params.toString()}`, {
      headers,
      cache: "no-store",
    });
    return { ok: true, cobertura: await handleApiResponse<RespuestaCobertura>(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, "No se pudo calcular la cobertura del mes.") };
  }
}
