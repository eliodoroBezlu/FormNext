/**
 * De qué dato del equipo elegido se llena un campo de la cabecera de una
 * plantilla (`VerificationField.datoEquipo`).
 *
 * Antes el formulario lo adivinaba comparando la etiqueta del campo con
 * nombres de atributos (ver `EquipmentAutofill.resolveAutofillValue`, que
 * sigue siendo el respaldo para las plantillas viejas). Ahora la plantilla lo
 * dice: «MARCA/MODELO» ← `marca_modelo`, «RESPONSABLE» ← `responsables`,
 * «VOLTAJE» ← `espec:voltaje`.
 *
 * **Misma lista que el backend** (`template-herra-equipos/domain/dato-equipo.ts`).
 *
 * TypeScript «borrable» (sin imports en tiempo de ejecución): sus pruebas
 * corren con `yarn test`.
 */

export const PREFIJO_CARACTERISTICA = "espec:";

export const DATOS_FIJOS_EQUIPO = [
  { valor: "codigo", etiqueta: "Código (número interno)" },
  { valor: "placa", etiqueta: "Placa" },
  { valor: "rfid", etiqueta: "RFID" },
  { valor: "descripcion", etiqueta: "Descripción" },
  { valor: "marca", etiqueta: "Marca" },
  { valor: "modelo", etiqueta: "Modelo" },
  { valor: "marca_modelo", etiqueta: "Marca / modelo" },
  { valor: "num_serie", etiqueta: "Número de serie" },
  { valor: "tipo", etiqueta: "Tipo de equipo" },
  { valor: "estado", etiqueta: "Estado" },
  { valor: "ubicacion", etiqueta: "Ubicación" },
  { valor: "area", etiqueta: "Área" },
  { valor: "superintendencia", etiqueta: "Superintendencia" },
  { valor: "gerencia", etiqueta: "Gerencia" },
  { valor: "responsables", etiqueta: "Responsables" },
] as const;

export interface OpcionDatoEquipo {
  valor: string;
  etiqueta: string;
  grupo: "Datos del equipo" | "Características";
}

/** Lo justo del catálogo de tipos para armar las opciones. */
export interface TipoParaDato {
  tipo_equipo: string;
  nombre?: string;
  campos: { name: string; label: string; obsoleto?: boolean; unidad?: string }[];
}

/**
 * Lo que se puede elegir para un campo: los datos fijos de cualquier equipo y
 * las características de los tipos que ofrece la plantilla (las de dos tipos
 * con la misma clave van una sola vez, con los dos nombres).
 */
export function opcionesDatoEquipo(catalogo: readonly TipoParaDato[], elegidos: readonly string[]): OpcionDatoEquipo[] {
  const fijos: OpcionDatoEquipo[] = DATOS_FIJOS_EQUIPO.map((d) => ({ ...d, grupo: "Datos del equipo" }));
  const porClave = new Map<string, { etiqueta: string; tipos: string[] }>();
  for (const t of catalogo) {
    if (!elegidos.includes(t.tipo_equipo)) continue;
    for (const c of t.campos) {
      if (c.obsoleto) continue;
      const actual = porClave.get(c.name) ?? { etiqueta: c.label, tipos: [] };
      actual.tipos.push(t.nombre?.trim() || t.tipo_equipo);
      porClave.set(c.name, actual);
    }
  }
  const caracteristicas: OpcionDatoEquipo[] = [...porClave]
    .map(([clave, { etiqueta, tipos }]) => ({
      valor: `${PREFIJO_CARACTERISTICA}${clave}`,
      etiqueta: elegidos.length > 1 ? `${etiqueta} (${tipos.join(", ")})` : etiqueta,
      grupo: "Características" as const,
    }))
    .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, "es"));
  return [...fijos, ...caracteristicas];
}

/** Lo que se lee del equipo (un subconjunto de `EquipoBackend`). */
export interface EquipoParaDato {
  codigo?: string;
  placa?: string;
  rfid?: string;
  descripcion?: string;
  marca?: string;
  modelo?: string;
  num_serie?: string;
  tipo_equipo?: string;
  estado?: string;
  ubicacion_id?: { nombre?: string; ruta?: string };
  area_id?: { nombre?: string; superintendencia?: { nombre?: string } };
  superintendencia_id?: { nombre?: string };
  gerencia_id?: { nombre?: string };
  responsables?: { nombre: string }[];
  especificaciones?: Record<string, unknown>;
  /**
   * La unidad de cada característica (clave → «t», «kg»…), tomada del catálogo
   * de tipos por quien carga los equipos (`conUnidades`). No viene del
   * backend con el equipo.
   */
  unidades?: Record<string, string>;
}

/**
 * Agrega a cada equipo las unidades de las características de su tipo, para
 * que el campo se llene con «2 t» y no con un «2» que no dice de qué.
 */
export function conUnidades<T extends EquipoParaDato>(equipos: readonly T[], catalogo: readonly TipoParaDato[]): T[] {
  const porTipo = new Map<string, Record<string, string>>();
  for (const t of catalogo) {
    const unidades: Record<string, string> = {};
    for (const c of t.campos) if (c.unidad?.trim()) unidades[c.name] = c.unidad.trim();
    if (Object.keys(unidades).length) porTipo.set(t.tipo_equipo, unidades);
  }
  return equipos.map((e) => {
    const unidades = e.tipo_equipo ? porTipo.get(e.tipo_equipo) : undefined;
    return unidades ? { ...e, unidades } : e;
  });
}

const texto = (v: unknown): string => {
  if (v === undefined || v === null) return "";
  if (v === true) return "Sí";
  if (v === false) return "No";
  return String(v).trim();
};

/**
 * El valor de un dato del equipo para llenar el campo; `""` si el equipo no lo
 * tiene (el campo queda para que lo escriba el inspector). `nombreTipo` es el
 * nombre visible del tipo, si se conoce («Equipos de soldar» y no la clave).
 */
export function valorDatoEquipo(dato: string, equipo: EquipoParaDato, nombreTipo?: string): string {
  if (dato.startsWith(PREFIJO_CARACTERISTICA)) {
    const clave = dato.slice(PREFIJO_CARACTERISTICA.length);
    const valor = texto(equipo.especificaciones?.[clave]);
    const unidad = equipo.unidades?.[clave];
    // Sin repetirla si el valor ya la trae («2 t» escrito a mano).
    return valor && unidad && !valor.toLowerCase().endsWith(unidad.toLowerCase()) ? `${valor} ${unidad}` : valor;
  }
  switch (dato) {
    case "marca_modelo": {
      const marca = texto(equipo.marca);
      const modelo = texto(equipo.modelo);
      return marca && modelo ? `${marca} / ${modelo}` : marca || modelo;
    }
    case "ubicacion":
      return texto(equipo.ubicacion_id?.ruta || equipo.ubicacion_id?.nombre);
    case "area":
      return texto(equipo.area_id?.nombre);
    case "superintendencia":
      return texto(equipo.superintendencia_id?.nombre || equipo.area_id?.superintendencia?.nombre);
    case "gerencia":
      return texto(equipo.gerencia_id?.nombre);
    case "tipo":
      return texto(nombreTipo || equipo.tipo_equipo);
    case "responsables":
      return (equipo.responsables ?? []).map((r) => r.nombre).join(" / ");
    case "codigo":
    case "placa":
    case "rfid":
    case "descripcion":
    case "marca":
    case "modelo":
    case "num_serie":
    case "estado":
      return texto(equipo[dato]);
    default:
      return "";
  }
}
