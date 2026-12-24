import {
  actualizarConfigFormulario,
  crearConfigFormulario,
  eliminarConfigFormulario,
  obtenerConfigFormularios,
} from "@/lib/actions/config-formulario-actions";
import { obtenerEquipos } from "@/lib/actions/equipo-actions";
import type { ConfigTipoEquipo } from "../../domain/models/Equipo";

/**
 * Las llamadas al servidor del catálogo de tipos de equipo
 * (`config_formularios` en el backend). Lo único de «Tipos de equipo» que
 * conoce las Server Actions.
 */

export const listarTipos = async (): Promise<ConfigTipoEquipo[]> =>
  (await obtenerConfigFormularios()) as ConfigTipoEquipo[];

/** Al crear, la clave es la elegida; al editar, la clave no cambia. */
export const guardarTipo = async (tipo: ConfigTipoEquipo, existente: boolean): Promise<ConfigTipoEquipo> => {
  const payload = { ...tipo, campos: tipo.campos.map((c) => ({ ...c, required: !!c.required })) };
  return (
    existente ? await actualizarConfigFormulario(tipo.tipo_equipo, payload) : await crearConfigFormulario(payload)
  ) as ConfigTipoEquipo;
};

export const darDeBajaTipo = (clave: string): Promise<void> => eliminarConfigFormulario(clave);

/** Cuántos equipos activos hay de cada tipo (para no dar de baja uno en uso sin saberlo). */
export async function contarEquiposPorTipo(): Promise<Record<string, number>> {
  const equipos = await obtenerEquipos();
  const cuenta: Record<string, number> = {};
  for (const e of equipos) cuenta[e.tipo_equipo] = (cuenta[e.tipo_equipo] ?? 0) + 1;
  return cuenta;
}
