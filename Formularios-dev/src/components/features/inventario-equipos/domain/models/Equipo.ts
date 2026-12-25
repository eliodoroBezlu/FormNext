/**
 * Los datos del inventario de equipos tal como los usa este módulo.
 *
 * Son un subconjunto de lo que devuelve el backend (`EquipoBackend` en
 * `lib/actions/equipo-actions.ts`): el dominio no depende de la capa de red,
 * y lo que no usa no lo declara.
 */

import type { FrecuenciaDeEquipo } from "@/lib/inventario/estadoEquipo";

export type Ambito = "area" | "superintendencia" | "gerencia";

/** Una entrada de catálogo: área, superintendencia, gerencia o clasificación. */
export interface Catalogo {
  _id: string;
  nombre: string;
}

/** Un nodo del árbol de ubicaciones (`ruta` = «Taller › Bodega 1 › Estante A»). */
export interface UbicacionEquipo extends Catalogo {
  padre: string | null;
  ancestros: string[];
  ruta: string;
  nivel: number;
  activo: boolean;
}

/** Una foto del equipo; la primera hace de portada. */
export interface FotoEquipo {
  url: string;
  nombre?: string;
  mime?: string;
  tamano?: number;
}

/**
 * Una característica propia de un tipo de equipo (voltaje, diámetro del
 * disco…). `name` es la **clave fija** con la que se guarda el valor;
 * `label` es lo que se ve y se puede corregir sin tocar datos.
 */
export interface CampoEspecificacion {
  name: string;
  label: string;
  /** "text" | "number" | "select" | "boolean" | "date" */
  type: string;
  required: boolean;
  options?: string[];
  /** Ya no se pide; los valores cargados se conservan. */
  obsoleto?: boolean;
  orden?: number;
  ayuda?: string;
  /** «V», «A», «pulg»… */
  unidad?: string;
  min?: number;
  max?: number;
}

/** Un tipo de equipo del catálogo («Tipos de equipo») y las características que pide. */
export interface ConfigTipoEquipo {
  /** Clave fija: la que guardan los equipos. */
  tipo_equipo: string;
  /** Nombre visible; sin él se muestra la clave. */
  nombre?: string;
  descripcion?: string;
  /** Nombres anteriores, que el importador reconoce. */
  alias?: string[];
  version?: number;
  campos: CampoEspecificacion[];
}

/**
 * Una persona a cargo de un equipo. Con `trabajador_id` es alguien del padrón
 * (`nombre` es la copia del momento); sin él, texto libre («GEO AGUAS»).
 */
export interface ResponsableEquipo {
  trabajador_id?: string;
  nombre: string;
}

/** Una persona del padrón, para elegir responsables. */
export interface PersonaPadron {
  _id: string;
  nombre: string;
  puesto?: string;
  area?: string;
}

export interface Equipo {
  _id: string;
  codigo: string;
  codigo_antiguo?: string;
  codigo_parte?: string;
  descripcion: string;
  marca?: string;
  modelo?: string;
  cantidad: number;
  costo?: number;
  num_serie?: string;
  frecuencia_uso?: string;
  frecuencia_inspeccion?: FrecuenciaDeEquipo;
  estado?: string;
  observaciones?: string;
  tipo_equipo: string;
  rfid?: string;
  placa?: string;
  ambito?: Ambito;
  area_id?: Catalogo;
  superintendencia_id?: Catalogo;
  gerencia_id?: Catalogo;
  subarea?: string;
  /** Una o varias personas a cargo (del padrón, o texto libre como «GEO AGUAS»). */
  responsables?: ResponsableEquipo[];
  ubicacion_id?: Pick<UbicacionEquipo, "_id" | "nombre" | "ancestros"> & { ruta?: string };
  clasificacion_id?: Catalogo;
  especificaciones?: Record<string, unknown>;
  fotos?: FotoEquipo[];
  /** Quién lo cargó y quién lo cambió por última vez, y cuándo. */
  creadoPor?: string;
  actualizadoPor?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Lo que se envía al crear o actualizar un equipo. */
export interface EquipoPayload {
  codigo: string;
  codigo_antiguo?: string;
  codigo_parte?: string;
  descripcion: string;
  marca?: string;
  modelo?: string;
  cantidad: number;
  costo?: number;
  num_serie?: string;
  frecuencia_uso?: string;
  frecuencia_inspeccion?: FrecuenciaDeEquipo;
  estado?: string;
  observaciones?: string;
  tipo_equipo: string;
  rfid?: string;
  placa?: string;
  ambito: Ambito;
  area_id?: string;
  superintendencia_id?: string;
  gerencia_id?: string;
  subarea?: string;
  /** `[]` quita a todos. */
  responsables: ResponsableEquipo[];
  ubicacion_id: string;
  clasificacion_id: string;
  especificaciones: Record<string, unknown>;
  fotos: FotoEquipo[];
}

/** Los catálogos que alimentan filtros y formulario. */
export interface CatalogosInventario {
  areas: Catalogo[];
  superintendencias: Catalogo[];
  gerencias: Catalogo[];
  ubicaciones: UbicacionEquipo[];
  clasificaciones: Catalogo[];
  configs: ConfigTipoEquipo[];
  /** El padrón, para elegir responsables. */
  personas: PersonaPadron[];
}

/** Ver `lib/inventario/estadoEquipo.ts`: qué estado se inspecciona y cuándo. */
export { ESTADOS_AL_CARGAR } from "@/lib/inventario/estadoEquipo";
