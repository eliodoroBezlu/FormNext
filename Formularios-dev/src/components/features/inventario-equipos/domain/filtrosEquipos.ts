/**
 * Los filtros de la lista del inventario.
 *
 * TypeScript «borrable»: sus pruebas corren con `yarn test`.
 */
import type { Equipo } from "./models/Equipo";

export interface FiltrosEquipos {
  texto: string;
  area: string;
  ubicacion: string;
  tipo: string;
  /** Una persona: sus equipos, aunque los comparta con otra. */
  responsable: string;
}

export const filtrosVacios = (): FiltrosEquipos => ({
  texto: "",
  area: "",
  ubicacion: "",
  tipo: "",
  responsable: "",
});

/** Los responsables de un equipo para mostrarlos: «A / B», como en el Excel. */
export const textoResponsables = (e: Pick<Equipo, "responsables">): string =>
  (e.responsables ?? []).map((r) => r.nombre).join(" / ");

const sinTildes = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/**
 * Filtrar por una ubicación incluye lo que está dentro de ella (sus bodegas y
 * estantes). Misma regla que `perteneceA` de `ubicaciones`, repetida aquí para
 * que este archivo se pruebe sin resolver alias.
 */
const estaEn = (u: Equipo["ubicacion_id"], id: string) =>
  !!u && (u._id === id || (u.ancestros ?? []).includes(id));

export function filtrarEquipos(equipos: Equipo[], f: FiltrosEquipos): Equipo[] {
  const t = f.texto.trim().toLowerCase();
  return equipos.filter((e) => {
    const coincide =
      !t ||
      [e.codigo, e.descripcion, e.marca, e.modelo, textoResponsables(e), e.num_serie].some((v) =>
        (v ?? "").toLowerCase().includes(t),
      );
    const responsable = sinTildes(f.responsable);
    return (
      coincide &&
      (!responsable || (e.responsables ?? []).some((r) => sinTildes(r.nombre) === responsable)) &&
      (!f.area || e.area_id?._id === f.area) &&
      (!f.ubicacion || estaEn(e.ubicacion_id, f.ubicacion)) &&
      (!f.tipo || e.tipo_equipo === f.tipo)
    );
  });
}

/** Las personas que tienen algún equipo, para el filtro. */
export const responsablesEnUso = (equipos: Equipo[]): string[] => {
  const porClave = new Map<string, string>();
  for (const e of equipos) {
    for (const r of e.responsables ?? []) {
      const k = sinTildes(r.nombre);
      if (!porClave.has(k)) porClave.set(k, r.nombre);
    }
  }
  return [...porClave.values()].sort((a, b) => a.localeCompare(b, "es"));
};

/** Los tipos que aparecen en la lista, para el filtro. */
export const tiposEnUso = (equipos: Equipo[]): string[] =>
  [...new Set(equipos.map((e) => e.tipo_equipo).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
