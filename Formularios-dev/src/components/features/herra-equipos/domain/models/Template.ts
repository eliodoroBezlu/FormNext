import { Section } from './Section';
import type { ControlDeUsos } from './ControlDeUsos';

export interface VerificationField {
  label: string;
  type: string;
  /** Valores ofrecidos cuando `type` es `select`. */
  options?: string[];
  /** Con `type: select`, admite un valor fuera de la lista. */
  permiteOtro?: boolean;
  dataSource?: string;
  /**
   * Valor con el que aparece el campo la primera vez. Solo se aplica si está
   * vacío, y queda editable.
   */
  valorPorDefecto?: string;
  obligatorio?: boolean;
  /** De qué dato del equipo elegido se llena (`marca`, `espec:<clave>`…). Ver `DatoEquipo.ts`. */
  datoEquipo?: string;
}

export type UnidadFrecuencia =
  | "diaria"
  | "semanal"
  | "mensual"
  | "trimestral"
  | "semestral"
  | "anual"
  | "personalizada";

export interface FrecuenciaInspeccion {
  unidad: UnidadFrecuencia;
  valorPersonalizado?: number;
  activa: boolean;
}

export interface FormTemplateHerraEquipos {
  _id: string;
  name: string;
  code: string;
  revision: string;
  type: "interna" | "externa";
  descripcion?: string;
  verificationFields: VerificationField[];
  sections: Section[];
  campoCodigoEquipo?: string;
  /** Tipos de equipo del catálogo que ofrece el selector (claves). */
  tiposEquipo?: string[];
  frecuencia?: FrecuenciaInspeccion;
  /** Cada N inspecciones, exigir otra plantilla (ver `ControlDeUsos.ts`). */
  controlDeUsos?: ControlDeUsos;
  createdAt: Date;
  updatedAt: Date;
}
