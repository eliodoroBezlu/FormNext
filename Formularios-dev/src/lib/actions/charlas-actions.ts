"use server";

import { getAuthHeaders, handleApiResponse } from "./helpers";
import { API_BASE_URL } from "../constants";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type {
  ActividadPgr,
  AreaDeCharlas,
  Charla,
  CierreDeLista,
  DatosContratista,
  DatosParaEmpezar,
  Difusion,
  FirmaEnLista,
  Lista,
  Material,
  MetaDelMes,
  Persona,
  TipoConCatalogo,
  VistaGestion,
  VistaInicio,
  VistaMes,
} from "@/components/features/charlas/domain/models/charla";

type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };

async function pedir<T>(ruta: string, porDefecto: string, init: RequestInit = {}): Promise<Resultado<T>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/charlas${ruta}`, { ...init, headers, cache: "no-store" });
    return { ok: true, datos: await handleApiResponse<T>(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, porDefecto) };
  }
}

const enviar = (method: "POST" | "PUT" | "PATCH", cuerpo: unknown): RequestInit => ({
  method,
  body: JSON.stringify(cuerpo),
});
const consulta = (datos: Record<string, string | number | undefined>): string =>
  "?" +
  new URLSearchParams(
    Object.entries(datos).flatMap(([k, v]) => (v === undefined || v === "" ? [] : [[k, String(v)]])),
  ).toString();
const id = encodeURIComponent;

// ── Vistas ──────────────────────────────────────────────────────────────────

export async function obtenerInicio(area: string): Promise<Resultado<VistaInicio>> {
  return pedir(`/inicio${consulta({ area })}`, "No se pudieron cargar las charlas.");
}

export async function obtenerMes(area: string, anio: number, mes: number): Promise<Resultado<VistaMes>> {
  return pedir(`/mes${consulta({ area, anio, mes })}`, "No se pudo cargar el mes.");
}

export async function obtenerGestion(area: string, anio: number): Promise<Resultado<VistaGestion>> {
  return pedir(`/gestion${consulta({ area, anio })}`, "No se pudo cargar la gestión.");
}

// ── Personas ────────────────────────────────────────────────────────────────

export async function buscarPersonas(q: string): Promise<Resultado<Persona[]>> {
  return pedir(`/personas${consulta({ q })}`, "No se pudo buscar.");
}

export async function obtenerPersonal(area: string): Promise<Resultado<Persona[]>> {
  return pedir(`/personal${consulta({ area })}`, "No se pudo cargar el personal del área.");
}

export async function obtenerAreasDeCharlas(): Promise<Resultado<AreaDeCharlas[]>> {
  return pedir("/areas", "No se pudieron cargar las áreas. Recargue la página.");
}

export async function obtenerUltimaFirma(
  persona: string,
): Promise<Resultado<{ firma: { imagen: string; fecha: string } | null }>> {
  return pedir(`/personas/${id(persona)}/ultima-firma`, "No se pudo cargar la firma anterior.");
}

// ── Catálogo y metas ────────────────────────────────────────────────────────

export async function listarCharlas(tipo?: TipoConCatalogo): Promise<Resultado<Charla[]>> {
  return pedir(`/catalogo${consulta({ tipo })}`, "No se pudo cargar la lista de charlas.");
}

export async function crearCharla(datos: {
  tipo: TipoConCatalogo;
  titulo: string;
  detalle?: string;
  pgrId?: string;
  actividadId?: string;
}): Promise<Resultado<Charla>> {
  return pedir("/catalogo", "No se pudo agregar.", enviar("POST", datos));
}

export async function actualizarCharla(
  charlaId: string,
  datos: { titulo?: string; detalle?: string; material?: Material },
): Promise<Resultado<Charla>> {
  return pedir(`/catalogo/${id(charlaId)}`, "No se pudo guardar.", enviar("PATCH", datos));
}

export async function darDeBajaCharla(charlaId: string): Promise<Resultado<{ ok: boolean }>> {
  return pedir(`/catalogo/${id(charlaId)}`, "No se pudo quitar.", { method: "DELETE" });
}

export async function buscarActividadesPgr(anio: number, q: string): Promise<Resultado<ActividadPgr[]>> {
  return pedir(`/actividades-pgr${consulta({ anio, q })}`, "No se pudieron cargar las actividades del PGR.");
}

export async function listarMetas(area: string, anio: number): Promise<Resultado<MetaDelMes[]>> {
  return pedir(`/metas${consulta({ area, anio })}`, "No se pudieron cargar las metas.");
}

export async function guardarMeta(
  meta: MetaDelMes & { restoDelAnio?: boolean },
): Promise<Resultado<{ ok: boolean; meses: number }>> {
  return pedir("/metas", "No se pudieron guardar las metas.", enviar("PUT", meta));
}

/** Sube el PDF de una charla a su carpeta. */
export async function subirMaterial(formData: FormData): Promise<Resultado<{ url: string; size: number }>> {
  try {
    const headers = await getAuthHeaders();
    delete headers["Content-Type"]; // lo pone fetch, con el boundary correcto
    const response = await fetch(`${API_BASE_URL}/upload?carpeta=charlas`, {
      method: "POST",
      headers,
      body: formData,
    });
    return { ok: true, datos: await handleApiResponse(response) };
  } catch (error) {
    return { ok: false, error: mensajeParaUsuario(error, "No se pudo subir el archivo.") };
  }
}

// ── Listas de asistencia ────────────────────────────────────────────────────

export async function empezarLista(datos: DatosParaEmpezar): Promise<Resultado<Difusion>> {
  return pedir("/listas", "No se pudo empezar la lista.", enviar("POST", datos));
}

export async function obtenerLista(listaId: string): Promise<Resultado<Lista>> {
  return pedir(`/listas/${id(listaId)}`, "No se pudo cargar la lista.");
}

export async function firmarLista(
  listaId: string,
  datos: { persona?: string; contratista?: DatosContratista; firma: string },
): Promise<Resultado<FirmaEnLista>> {
  return pedir(`/listas/${id(listaId)}/firmas`, "No se pudo guardar la firma.", enviar("POST", datos));
}

export async function quitarFirma(
  listaId: string,
  firmaId: string,
  motivo: string,
): Promise<Resultado<{ ok: boolean }>> {
  return pedir(
    `/listas/${id(listaId)}/firmas/${id(firmaId)}/quitar`,
    "No se pudo quitar la firma.",
    enviar("POST", { motivo }),
  );
}

export async function cerrarLista(
  listaId: string,
  datos: CierreDeLista,
): Promise<Resultado<Difusion>> {
  return pedir(`/listas/${id(listaId)}/cerrar`, "No se pudo cerrar la lista.", enviar("POST", datos));
}

export async function anularLista(listaId: string, motivo: string): Promise<Resultado<{ ok: boolean }>> {
  return pedir(`/listas/${id(listaId)}/anular`, "No se pudo anular la lista.", enviar("POST", { motivo }));
}
