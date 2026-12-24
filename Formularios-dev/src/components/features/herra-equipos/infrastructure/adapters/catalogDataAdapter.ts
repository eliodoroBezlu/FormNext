import { fetchDataBySource, DataSourceType } from "@/lib/actions/dataSourceService";
import { obtenerEquipos, EquipoBackend } from "@/lib/actions/equipo-actions";
import { obtenerConfigFormularios } from "@/lib/actions/config-formulario-actions";
import { conUnidades, type TipoParaDato } from "../../domain/models/DatoEquipo";
import { seInspecciona } from "@/lib/inventario/estadoEquipo";
import { obtenerMesActualParada } from "@/lib/actions/paradas-planta-actions";
import {
  obtenerAreas,
  obtenerCadenaDeAreas,
  CadenaOrganizativa,
} from "@/lib/actions/area-actions";
import {
  obtenerDisponibilidadEquipos,
  DisponibilidadEquipo,
} from "@/lib/actions/equipment-tracking";

export type {
  DataSourceType,
  EquipoBackend,
  DisponibilidadEquipo,
  CadenaOrganizativa,
};

/**
 * Obtiene los valores disponibles para un origen de datos genérico
 * (área, superintendencia, trabajador, gerencia, cargo, equipo, etc.)
 * usado por los campos de tipo "autocomplete" del formulario.
 */
export const fetchDataBySourceAdapter = async (
  dataSource: DataSourceType,
): Promise<string[]> => {
  return fetchDataBySource(dataSource);
};

/**
 * Los equipos que se pueden elegir para una inspección, con lo que hace falta
 * para autollenar los campos con sus datos.
 *
 * Solo los que se inspeccionan este mes: los operativos y, si es mes de parada
 * de planta, los de parada (por estado o frecuencia; `lib/inventario/estadoEquipo.ts`). Si
 * el calendario no responde, se ofrecen solo los operativos. Van con la unidad
 * de cada característica (el campo se llena con «2 t»).
 */
export const obtenerEquiposParaInspeccionAdapter = async (): Promise<EquipoBackend[]> => {
  const [equipos, tipos, mesActual] = await Promise.all([
    obtenerEquipos(),
    // El catálogo de tipos solo lo lee el administrador. Sin él se pierden las
    // unidades, pero el técnico tiene que poder elegir su herramienta igual.
    listarTiposEquipoAdapter().catch((): TipoParaDato[] => []),
    obtenerMesActualParada(),
  ]);
  const esMesDeParada = mesActual.ok && mesActual.datos.esMesDeParada;
  return conUnidades(
    equipos.filter((e) => seInspecciona(e.estado, esMesDeParada, e.frecuencia_inspeccion)),
    tipos,
  );
};

/**
 * Obtiene los nombres de las áreas activas, usado por el selector
 * de áreas del panel de aprobaciones.
 */
export const obtenerAreasAdapter = async (): Promise<string[]> => {
  return obtenerAreas();
};

/**
 * Obtiene la cadena Gerencia → Superintendencia → Área del maestro, para
 * deducir esos dos campos del área que elige el inspector.
 */
export const obtenerCadenaDeAreasAdapter = async (): Promise<
  CadenaOrganizativa[]
> => {
  return obtenerCadenaDeAreas();
};

/**
 * Obtiene la disponibilidad de códigos de equipo para un template, según
 * su frecuencia de inspección configurada (si no tiene, todos disponibles).
 */
export const obtenerDisponibilidadEquiposAdapter = async (
  templateCode: string,
  area?: string,
): Promise<DisponibilidadEquipo[]> => {
  return obtenerDisponibilidadEquipos(templateCode, area);
};

/**
 * El catálogo de tipos de equipo («Tipos de equipo» del inventario), para que
 * el constructor diga qué tipos ofrece la plantilla y de qué característica
 * sale cada campo.
 */
export const listarTiposEquipoAdapter = async (): Promise<TipoParaDato[]> =>
  (await obtenerConfigFormularios()).map((t) => ({
    tipo_equipo: t.tipo_equipo,
    nombre: t.nombre,
    campos: t.campos.map((c) => ({ name: c.name, label: c.label, obsoleto: c.obsoleto, unidad: c.unidad })),
  }));
