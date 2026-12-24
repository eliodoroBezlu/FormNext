'use server'

import { API_BASE_URL } from "../constants";
import { getAuthHeaders, handleApiResponse } from "./helpers";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";

/**
 * Una característica de un tipo de equipo. `name` es la clave fija con la que
 * se guarda el valor (vacía en una nueva: el backend la saca de la etiqueta);
 * `label` se puede corregir sin tocar datos.
 */
export interface CampoFormulario {
  name: string;
  label: string;
  type: string; // "text" | "number" | "select" | "boolean" | "date"
  required: boolean;
  options?: string[];
  obsoleto?: boolean;
  orden?: number;
  ayuda?: string;
  unidad?: string;
  min?: number;
  max?: number;
}

/** Un tipo de equipo del catálogo («Tipos de equipo»). */
export interface ConfigFormularioBackend {
  /** Clave fija del tipo. */
  tipo_equipo: string;
  /** Nombre visible. */
  nombre?: string;
  descripcion?: string;
  /** Nombres anteriores (los reconoce el importador). */
  alias?: string[];
  version?: number;
  campos: CampoFormulario[];
  createdAt?: string;
  updatedAt?: string;
}

// Obtener todas las configuraciones
export async function obtenerConfigFormularios(): Promise<ConfigFormularioBackend[]> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/config-formulario`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });
    return handleApiResponse<ConfigFormularioBackend[]>(response);
  } catch (error) {
    console.error('Error al obtener config formularios:', error);
    throw new Error(`No se pudieron obtener las configuraciones: ${mensajeParaUsuario(error, 'Error desconocido')}`);
  }
}

// Obtener una configuración específica
export async function obtenerConfigFormularioPorTipo(tipoEquipo: string): Promise<ConfigFormularioBackend> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/config-formulario/${encodeURIComponent(tipoEquipo)}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });
    return handleApiResponse<ConfigFormularioBackend>(response);
  } catch (error) {
    console.error(`Error al obtener config formulario para ${tipoEquipo}:`, error);
    throw new Error(`No se pudo obtener la configuración: ${mensajeParaUsuario(error, 'Error desconocido')}`);
  }
}

// Crear nueva configuración
export async function crearConfigFormulario(data: ConfigFormularioBackend): Promise<ConfigFormularioBackend> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/config-formulario`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleApiResponse<ConfigFormularioBackend>(response);
  } catch (error) {
    console.error('Error al crear config formulario:', error);
    throw new Error(`No se pudo crear la configuración: ${mensajeParaUsuario(error, 'Error desconocido')}`);
  }
}

// Actualizar configuración
export async function actualizarConfigFormulario(tipoEquipo: string, data: ConfigFormularioBackend): Promise<ConfigFormularioBackend> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/config-formulario/${encodeURIComponent(tipoEquipo)}`, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleApiResponse<ConfigFormularioBackend>(response);
  } catch (error) {
    console.error('Error al actualizar config formulario:', error);
    throw new Error(`No se pudo actualizar la configuración: ${mensajeParaUsuario(error, 'Error desconocido')}`);
  }
}

// Eliminar configuración
export async function eliminarConfigFormulario(tipoEquipo: string): Promise<void> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/config-formulario/${encodeURIComponent(tipoEquipo)}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Error al eliminar');
    }
  } catch (error) {
    console.error('Error al eliminar config formulario:', error);
    throw new Error(`No se pudo eliminar la configuración: ${mensajeParaUsuario(error, 'Error desconocido')}`);
  }
}
