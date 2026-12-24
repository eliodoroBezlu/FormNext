import type { CamposVersionado } from "@/types/versionado"
import type { ControlDeUsos } from "./ControlDeUsos"

export type ResponseType =
  | "si_no_na"
  | "text"
  | "number"
  | "boolean"
  | "date"
  | "textarea"
  | "bien_mal"
  | "bueno_malo_na"
  | "operativo_mantenimiento"

export interface ResponseOptionHerraEquipos {
  label: string
  value: string | number | boolean
  color?: string
}

export interface ResponseConfigHerraEquipos {
  type: ResponseType
  options?: ResponseOptionHerraEquipos[]
  placeholder?: string
  min?: number
  max?: number
}

export interface QuestionHerraEquipos {
  _id?: string
  text: string
  obligatorio: boolean
  responseConfig: ResponseConfigHerraEquipos
  order?: number
  image?: {
    url: string
    caption: string
  }
}

export interface SectionImageHerraEquipos {
  _id?: string
  url: string
  caption: string
  order?: number
}

export interface SectionHerraEquipos {
  _id?: string
  title: string
  description?: string
  images?: SectionImageHerraEquipos[]
  questions: QuestionHerraEquipos[]
  order?: number
  isParent?: boolean
  parentId?: string | null
  subsections?: SectionHerraEquipos[]
}

export type VerificationFieldType =
  | "text"
  | "date"
  | "number"
  | "select"
  | "autocomplete"
  | "firma"
  | "time"

export interface VerificationFieldHerraEquipos {
  label: string
  type: VerificationFieldType
  /** Valores ofrecidos cuando `type` es `select`. */
  options?: string[]
  /**
   * Con `type: select`, deja escribir un valor fuera de la lista. Se guarda el
   * texto tal cual, no la palabra «Otro».
   */
  permiteOtro?: boolean
  dataSource?: string
  /**
   * Valor con el que aparece el campo la primera vez.
   *
   * Pensado para los que siempre llevan lo mismo —`EMPRESA` es el caso— y que
   * preguntárselos al inspector en cada parte es trabajo sin información. Se
   * aplica solo sobre un campo vacío y el inspector puede cambiarlo.
   */
  valorPorDefecto?: string
  obligatorio?: boolean
  /** De qué dato del equipo elegido se llena (`marca`, `espec:<clave>`…). Ver `DatoEquipo.ts`. */
  datoEquipo?: string
}

export type UnidadFrecuencia =
  | "diaria"
  | "semanal"
  | "mensual"
  | "trimestral"
  | "semestral"
  | "anual"
  | "personalizada"

export interface FrecuenciaInspeccionHerraEquipos {
  unidad: UnidadFrecuencia
  valorPersonalizado?: number
  activa: boolean
}

export interface FormBuilderDataHerraEquipos {
  name: string
  code: string
  revision: string
  type: "interna" | "externa"
  descripcion?: string
  verificationFields: VerificationFieldHerraEquipos[]
  sections: SectionHerraEquipos[]
  campoCodigoEquipo?: string
  /** Tipos de equipo del catálogo que ofrece el selector (claves). */
  tiposEquipo?: string[]
  frecuencia?: FrecuenciaInspeccionHerraEquipos
  /** Cada N inspecciones, exigir otra plantilla (ver `ControlDeUsos.ts`). */
  controlDeUsos?: ControlDeUsos
  /**
   * Roles que ven y pueden llenar esta plantilla.
   * Vacío = visible para todos (comportamiento por defecto).
   */
  rolesVisibles?: string[]
}

export interface FormTemplateHerraEquipos
  extends FormBuilderDataHerraEquipos,
    CamposVersionado {
  _id: string
  createdAt: Date
  updatedAt: Date
}
