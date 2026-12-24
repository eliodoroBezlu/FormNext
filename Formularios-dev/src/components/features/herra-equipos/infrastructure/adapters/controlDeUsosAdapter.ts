import {
  verificarControlDeUsos,
  type DecisionControlDeUsos,
} from "@/lib/actions/equipment-tracking";
import { getTemplatesHerraEquipos } from "@/lib/actions/template-herra-equipos";

export type { DecisionControlDeUsos };

export interface PlantillaResumen {
  code: string;
  name: string;
}

/** Qué plantilla le toca al equipo según el control de usos de las plantillas. */
export const verificarControlDeUsosAdapter = (codigo: string, templateCode: string) =>
  verificarControlDeUsos(codigo, templateCode);

/** Las plantillas vigentes (código y nombre), ordenadas por código. */
export const listarPlantillasAdapter = async (): Promise<PlantillaResumen[]> => {
  const r = await getTemplatesHerraEquipos();
  if (!r.success) throw new Error(r.error);
  return r.data
    .map((t) => ({ code: t.code, name: t.name }))
    .sort((a, b) => a.code.localeCompare(b.code));
};
