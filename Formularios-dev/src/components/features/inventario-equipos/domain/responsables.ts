/**
 * Los responsables de un equipo en pantalla: elegir personas del padrón (con
 * su vínculo) o escribir un nombre que no está («GEO AGUAS»).
 *
 * **Misma regla que el backend** (`equipos/domain/responsables.ts`): dos
 * entradas son la misma persona si comparten `trabajador_id` o, sin vínculo,
 * si se llaman igual ignorando mayúsculas y tildes.
 *
 * TypeScript «borrable» (sin imports en tiempo de ejecución): sus pruebas
 * corren con `yarn test`.
 */
import type { Equipo, PersonaPadron, ResponsableEquipo } from "./models/Equipo";

/** Una opción para elegir: del padrón (con id y su puesto) o un texto ya usado. */
export interface OpcionResponsable extends ResponsableEquipo {
  /** «Supervisor mecánico · Molienda», para distinguir a dos parecidos. */
  detalle?: string;
}

/** Misma persona escrita distinto: sin tildes, mayúsculas ni espacios de más. */
export const claveDeNombre = (t: string): string =>
  String(t ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();

const comoResponsable = (r: ResponsableEquipo | string): ResponsableEquipo =>
  typeof r === "string"
    ? { nombre: r.replace(/\s+/g, " ").trim() }
    : {
        nombre: String(r?.nombre ?? "").replace(/\s+/g, " ").trim(),
        ...(r?.trabajador_id ? { trabajador_id: r.trabajador_id } : {}),
      };

/** Sin vacíos ni repetidos, en el mismo orden. */
export function limpiarResponsables(lista: readonly (ResponsableEquipo | string)[] = []): ResponsableEquipo[] {
  const vistos = new Set<string>();
  const limpios: ResponsableEquipo[] = [];
  for (const crudo of lista) {
    const r = comoResponsable(crudo);
    if (!r.nombre) continue;
    const claves = [r.trabajador_id ? `id:${r.trabajador_id}` : "", `nombre:${claveDeNombre(r.nombre)}`].filter(Boolean);
    if (claves.some((c) => vistos.has(c))) continue;
    claves.forEach((c) => vistos.add(c));
    limpios.push(r);
  }
  return limpios;
}

/**
 * Lo elegido o escrito, vinculado al padrón cuando es la misma persona:
 * «gomez velasco limbert» escrito a mano pasa a ser la persona del padrón (con
 * su id y su nombre como figura allí). Lo que no está queda como texto.
 */
export function comoOpciones(
  valores: readonly (ResponsableEquipo | string)[],
  opciones: readonly OpcionResponsable[],
): ResponsableEquipo[] {
  const delPadron = new Map<string, OpcionResponsable>();
  for (const o of opciones) {
    if (o.trabajador_id && !delPadron.has(claveDeNombre(o.nombre))) delPadron.set(claveDeNombre(o.nombre), o);
  }
  return limpiarResponsables(
    valores.map((v) => {
      const r = comoResponsable(v);
      if (r.trabajador_id) return r;
      const o = delPadron.get(claveDeNombre(r.nombre));
      return o ? { trabajador_id: o.trabajador_id, nombre: o.nombre } : r;
    }),
  );
}

/**
 * A quién se puede elegir: el padrón y, además, los textos ya usados en otros
 * equipos que no son de nadie del padrón («GEO AGUAS»), por nombre.
 */
export function opcionesResponsables(equipos: Equipo[], personas: PersonaPadron[]): OpcionResponsable[] {
  const padron: OpcionResponsable[] = personas.map((p) => ({
    trabajador_id: p._id,
    nombre: p.nombre,
    detalle: [p.puesto, p.area].filter(Boolean).join(" · ") || undefined,
  }));
  const enPadron = new Set(padron.map((p) => claveDeNombre(p.nombre)));
  const textos = limpiarResponsables(
    equipos.flatMap((e) => (e.responsables ?? []).filter((r) => !r.trabajador_id)),
  ).filter((r) => !enPadron.has(claveDeNombre(r.nombre)));
  return [...padron, ...textos].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

/** Para el Autocomplete: la misma persona. */
export const mismoResponsable = (a: ResponsableEquipo, b: ResponsableEquipo): boolean =>
  a.trabajador_id || b.trabajador_id
    ? a.trabajador_id === b.trabajador_id
    : claveDeNombre(a.nombre) === claveDeNombre(b.nombre);
