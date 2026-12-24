// lib/actions/equipment-tracking.ts
"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";

/**
 * Qué plantilla le toca a un equipo según el control de usos (la regla que
 * se configura en la plantilla: «cada 6 pre-usos, la frecuente»).
 */
export interface DecisionControlDeUsos {
  /** `false`: la plantilla no participa de ningún control. */
  aplica: boolean;
  abrir: string;
  redirigir: boolean;
  mensaje: string;
  usos?: number;
  limite?: number;
  faltan?: number;
}

export interface DisponibilidadEquipo {
  codigo: string;
  ultimaInspeccion: string | null;
  proximaInspeccion: string | null;
  disponible: boolean;
}

/**
 * Disponibilidad de códigos de equipo para un template, según la frecuencia
 * configurada en ese template. Si el template no tiene frecuencia activa,
 * el backend devuelve todos los códigos como disponibles (sin restricción).
 */
export async function obtenerDisponibilidadEquipos(
  templateCode: string,
  area?: string,
): Promise<DisponibilidadEquipo[]> {
  try {
    const headers = await getAuthHeaders();
    const params = new URLSearchParams({ templateCode });
    if (area) params.append("area", area);

    const response = await fetch(
      `${API_BASE_URL}/equipment-tracking/disponibilidad?${params.toString()}`,
      { method: "GET", headers, cache: "no-store" },
    );

    return await handleApiResponse<DisponibilidadEquipo[]>(response);
  } catch (error) {
    console.error("❌ [ACTION] Error al obtener disponibilidad de equipos:", error);
    // Ante un error, no bloquear al usuario: se resuelve como "sin datos" y
    // el llamador debe tratarlo como "no restringir" (fail-open, igual que
    // el comportamiento actual sin esta funcionalidad).
    return [];
  }
}

export async function verificarControlDeUsos(
  codigo: string,
  templateCode: string,
): Promise<
  { ok: true; decision: DecisionControlDeUsos } | { ok: false; error: string }
> {
  try {
    const headers = await getAuthHeaders();
    const params = new URLSearchParams({ codigo, templateCode });
    const response = await fetch(
      `${API_BASE_URL}/equipment-tracking/control-de-usos?${params.toString()}`,
      { method: "GET", headers, cache: "no-store" },
    );
    return {
      ok: true,
      decision: await handleApiResponse<DecisionControlDeUsos>(response),
    };
  } catch (error) {
    return {
      ok: false,
      error: mensajeParaUsuario(error, "No se pudo revisar el control de usos del equipo"),
    };
  }
}
