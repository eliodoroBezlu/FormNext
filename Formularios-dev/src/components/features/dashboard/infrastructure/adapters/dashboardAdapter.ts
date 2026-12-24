// Adaptador delgado alrededor de las Server Actions consumidas por el
// feature "dashboard" (MisInspeccionesView, NotificationBell, ActivityFeed).
// Los componentes de presentation/ y los hooks de application/ nunca
// importan estas Server Actions directamente — siempre pasan por acá.

import {
  getInspectionsHerraEquipos,
  getRecentActivityByArea,
  type InspectionResponse,
} from "@/lib/actions/inspection-herra-equipos";
import {
  getTemplatesHerraEquipos,
  type TemplateHerraEquipo,
} from "@/lib/actions/template-herra-equipos";
import {
  getInstances,
  type GetInstancesFilters,
} from "@/lib/actions/instance-actions";
import { obtenerSistemasEmergenciaReport } from "@/app/actions/inspeccion";
import { obtenerTecnicosConUsuario } from "@/lib/actions/trabajador-actions";
import { obtenerCobertura } from "@/lib/actions/cobertura-actions";
import { obtenerAvisosDeEquipos } from "@/lib/actions/graficos-herramientas-actions";
import { guardarPreseleccion } from "@/components/features/herra-equipos/application/hooks/useControlDeUsos";
import {
  descargarPdfHerraEquipoCliente,
  descargarPdfIroIsopCliente,
  descargarPdfInspeccionesEmergenciaCliente,
} from "@/lib/actions/client";

export type { InspectionResponse, TemplateHerraEquipo };

export interface HerraEquiposFilters {
  submittedBy?: string;
}

export interface RecentActivityFilters {
  areas?: string[];
  submittedBy?: string;
  limit?: number;
  sinceHours?: number;
}

export interface EmergenciaReportFilters {
  area?: string;
  /** Año del formulario. */
  anio?: string;
}

export const dashboardAdapter = {
  /** Cobertura mensual de una plantilla en un área (tarjeta de pendientes). */
  async getCobertura(consulta: { templateCode: string; area: string; anio: number; mes: number }) {
    return obtenerCobertura(consulta);
  },

  /**
   * Deja elegido el equipo para la plantilla: al abrirla, el selector lo trae
   * marcado (lo mismo que usa el control de usos).
   */
  preseleccionarEquipo(templateCode: string, codigo: string) {
    guardarPreseleccion(templateCode, codigo);
  },

  /** Los equipos que una inspección dejó inoperativos en los últimos días. */
  async getAvisosDeEquipos(area?: string) {
    return obtenerAvisosDeEquipos(area);
  },

  /** Inspecciones de Herramientas y Equipos (propias o filtradas). */
  async getHerraEquiposInspections(filtros?: HerraEquiposFilters) {
    return getInspectionsHerraEquipos(filtros);
  },

  /** Catálogo de templates de Herramientas y Equipos (para resolver nombres). */
  async getHerraEquiposTemplates() {
    return getTemplatesHerraEquipos();
  },

  /** Instancias de IRO-ISOP. */
  async getIsoInstances(filtros: GetInstancesFilters) {
    return getInstances(filtros);
  },

  /** Trabajadores con usuario (usuario, nombre y área) para elegir un técnico. */
  async getTecnicos() {
    return obtenerTecnicosConUsuario();
  },

  /** Reporte de Sistemas de Emergencia (por área y año). */
  async getEmergenciaReport(filtros: EmergenciaReportFilters) {
    return obtenerSistemasEmergenciaReport(filtros);
  },

  /** Actividad reciente (últimas N horas) usada por la campana y el feed. */
  async getRecentActivityByArea(params: RecentActivityFilters) {
    return getRecentActivityByArea(params);
  },

  async downloadHerraEquipoPdf(id: string) {
    return descargarPdfHerraEquipoCliente(id);
  },

  async downloadIroIsopPdf(id: string) {
    return descargarPdfIroIsopCliente(id);
  },

  async downloadEmergenciaPdf(id: string) {
    return descargarPdfInspeccionesEmergenciaCliente(id);
  },
};
