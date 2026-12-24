/**
 * El catálogo de tipos de equipo en pantalla: cómo se nombran y cómo se
 * edita la lista de características de un tipo.
 *
 * La clave de un tipo y la de cada característica **no se editan** desde la
 * pantalla: son las que guardan los datos. Lo que se corrige es el nombre o la
 * etiqueta. Quitar una característica la marca obsoleta (el backend hace lo
 * mismo con la que deja de enviarse), así los valores cargados no se pierden.
 *
 * TypeScript «borrable» (sin imports en tiempo de ejecución): sus pruebas
 * corren con `yarn test`.
 */
import type { CampoEspecificacion, ConfigTipoEquipo } from "./models/Equipo";

export const TIPOS_CARACTERISTICA = [
  { valor: "text", etiqueta: "Texto" },
  { valor: "number", etiqueta: "Número" },
  { valor: "select", etiqueta: "Lista de opciones" },
  { valor: "boolean", etiqueta: "Sí / No" },
  { valor: "date", etiqueta: "Fecha" },
] as const;

/** Lo que se muestra: el nombre, o la clave si todavía no tiene. */
export const nombreDeTipo = (t: Pick<ConfigTipoEquipo, "tipo_equipo" | "nombre">): string =>
  t.nombre?.trim() || t.tipo_equipo;

export interface OpcionTipo {
  /** Clave (`tipo_equipo`). */
  valor: string;
  etiqueta: string;
}

/** Los tipos para elegir, por nombre. */
export const opcionesDeTipo = (configs: readonly ConfigTipoEquipo[]): OpcionTipo[] =>
  configs
    .map((c) => ({ valor: c.tipo_equipo, etiqueta: nombreDeTipo(c) }))
    .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, "es"));

/** El nombre de una clave de tipo, con el catálogo a mano. */
export const nombreDeClave = (configs: readonly ConfigTipoEquipo[], clave: string): string => {
  const t = configs.find((c) => c.tipo_equipo === clave);
  return t ? nombreDeTipo(t) : clave;
};

/** «Diámetro de disco (pulg)» → `diametro_de_disco_pulg` (misma regla que el backend). */
export const claveDesdeEtiqueta = (etiqueta: string): string =>
  String(etiqueta ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/ /g, "_")
    .slice(0, 60);

/** Una característica nueva (sin clave: la pone el backend). */
export const caracteristicaNueva = (): CampoEspecificacion => ({
  name: "",
  label: "",
  type: "text",
  required: false,
  obsoleto: false,
});

/** Las vigentes primero (en su orden) y las obsoletas al final. */
export const ordenarCaracteristicas = (campos: readonly CampoEspecificacion[]): CampoEspecificacion[] =>
  [...campos].sort((a, b) => Number(!!a.obsoleto) - Number(!!b.obsoleto) || (a.orden ?? 0) - (b.orden ?? 0));

/** Mueve una característica de lugar (arriba/abajo). */
export function moverCaracteristica(
  campos: readonly CampoEspecificacion[],
  desde: number,
  hasta: number,
): CampoEspecificacion[] {
  if (hasta < 0 || hasta >= campos.length || desde === hasta) return [...campos];
  const copia = [...campos];
  const [c] = copia.splice(desde, 1);
  copia.splice(hasta, 0, c);
  return copia.map((x, i) => ({ ...x, orden: i }));
}

/**
 * Problemas de la lista antes de guardar: etiquetas vacías, dos con la misma
 * clave (también la que saldría de la etiqueta) y listas sin opciones.
 */
export function problemasDeCaracteristicas(campos: readonly CampoEspecificacion[]): string[] {
  const problemas: string[] = [];
  const claves = new Map<string, string>();
  for (const c of campos) {
    const etiqueta = c.label.trim();
    if (!etiqueta) {
      problemas.push("Hay una característica sin nombre.");
      continue;
    }
    const clave = c.name || claveDesdeEtiqueta(etiqueta);
    const otra = claves.get(clave);
    if (otra) problemas.push(`«${etiqueta}» y «${otra}» terminan con la misma clave (${clave}).`);
    claves.set(clave, etiqueta);
    if (c.type === "select" && !c.obsoleto && !(c.options ?? []).some((o) => o.trim())) {
      problemas.push(`«${etiqueta}» es una lista y no tiene opciones.`);
    }
    if (typeof c.min === "number" && typeof c.max === "number" && c.min > c.max) {
      problemas.push(`«${etiqueta}»: el mínimo es mayor que el máximo.`);
    }
  }
  return problemas;
}

// ── El formulario de un tipo ────────────────────────────────────────────────

/** Una característica en el formulario: todo como texto (las opciones, separadas por coma). */
export interface CaracteristicaForm {
  /** Clave fija; vacía en una nueva. */
  name: string;
  label: string;
  type: string;
  required: boolean;
  obsoleto: boolean;
  unidad: string;
  ayuda: string;
  /** «Tijera, Extensión, Recta». */
  opciones: string;
  min: string;
  max: string;
  /** Ya existe en la base: no se borra, se marca obsoleta. */
  guardada: boolean;
}

export interface TipoForm {
  /** Clave del tipo: se elige al crearlo y después no cambia. */
  tipo_equipo: string;
  nombre: string;
  descripcion: string;
  campos: CaracteristicaForm[];
}

export const caracteristicaFormNueva = (): CaracteristicaForm => ({
  name: "",
  label: "",
  type: "text",
  required: false,
  obsoleto: false,
  unidad: "",
  ayuda: "",
  opciones: "",
  min: "",
  max: "",
  guardada: false,
});

export const tipoFormVacio = (): TipoForm => ({ tipo_equipo: "", nombre: "", descripcion: "", campos: [] });

/** Para editar un tipo existente: las vigentes en su orden y las obsoletas al final. */
export const formDesdeTipo = (t: ConfigTipoEquipo): TipoForm => ({
  tipo_equipo: t.tipo_equipo,
  nombre: nombreDeTipo(t),
  descripcion: t.descripcion ?? "",
  campos: ordenarCaracteristicas(t.campos).map((c) => ({
    name: c.name,
    label: c.label,
    type: c.type,
    required: !!c.required,
    obsoleto: !!c.obsoleto,
    unidad: c.unidad ?? "",
    ayuda: c.ayuda ?? "",
    opciones: (c.options ?? []).join(", "),
    min: c.min === undefined || c.min === null ? "" : String(c.min),
    max: c.max === undefined || c.max === null ? "" : String(c.max),
    guardada: true,
  })),
});

const numeroOpcional = (t: string): number | undefined => {
  const limpio = t.trim().replace(",", ".");
  if (!limpio) return undefined;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : undefined;
};

/** Lo que se envía al backend. Solo lo que corresponde a cada tipo de característica. */
export function tipoDesdeForm(f: TipoForm): ConfigTipoEquipo {
  return {
    tipo_equipo: f.tipo_equipo.trim(),
    nombre: f.nombre.trim() || f.tipo_equipo.trim(),
    descripcion: f.descripcion.trim() || undefined,
    campos: f.campos.map((c, orden) => ({
      name: c.name,
      label: c.label.trim(),
      type: c.type,
      required: c.required && !c.obsoleto,
      obsoleto: c.obsoleto,
      orden,
      unidad: c.unidad.trim() || undefined,
      ayuda: c.ayuda.trim() || undefined,
      options:
        c.type === "select"
          ? [...new Set(c.opciones.split(",").map((o) => o.trim()).filter(Boolean))]
          : undefined,
      min: c.type === "number" ? numeroOpcional(c.min) : undefined,
      max: c.type === "number" ? numeroOpcional(c.max) : undefined,
    })),
  };
}
