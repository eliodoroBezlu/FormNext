/**
 * Matriz de inspecciones: qué inspecciona cada área. TypeScript puro: se prueba
 * con `yarn test`. Los datos los entrega el módulo `matriz-inspecciones` del
 * backend; aquí se editan y se comparan con el inventario antes de guardar.
 */

export interface Columna {
  /** Fija: no cambia aunque se corrija el nombre. */
  clave: string;
  nombre: string;
  /** Códigos de los formatos con los que se hace; vacío si no hay formulario. */
  formatos: string[];
  /** Quitada de la vista: conserva lo marcado por si se vuelve a poner. */
  oculta: boolean;
}

export interface Fila {
  nombre: string;
  /** Ids del maestro: dos o más si son áreas que van juntas. */
  areas: string[];
  enLaMatriz: boolean;
  /** Claves de las columnas que le tocan. */
  columnas: string[];
  /** Cuántos equipos tiene de cada tipo, sin los dados de baja. */
  equipos: Record<string, number>;
}

export interface Formato {
  codigo: string;
  nombre: string;
  /** Los tipos de equipo del inventario que inspecciona. */
  tipos: string[];
}

/** Lo que se edita y se guarda. */
export interface Edicion {
  columnas: Columna[];
  filas: Fila[];
  /** Diferencias con el inventario que alguien dio por buenas. */
  confirmadas: string[];
}

export interface Matriz extends Edicion {
  /** 0 si nunca se guardó: se está viendo lo del Excel. */
  version: number;
  actualizadoPor?: string;
  actualizadoEn?: string;
  formatos: Formato[];
}

export interface Diferencia {
  clave: string;
  fila: Fila;
  columna: Columna;
  equipos: number;
  /** `sin-marcar`: tiene equipos y no le toca. `sin-equipos`: le toca y no tiene. */
  tipo: "sin-marcar" | "sin-equipos";
}

const normal = (t: string): string =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const columnasVisibles = (columnas: readonly Columna[]): Columna[] => columnas.filter((c) => !c.oculta);
export const filasVisibles = (filas: readonly Fila[]): Fila[] => filas.filter((f) => f.enLaMatriz);
export const leToca = (fila: Fila, columna: Columna): boolean => fila.columnas.includes(columna.clave);
export const claveDeFila = (fila: Fila): string => fila.areas[0];

/** Los tipos del inventario que inspecciona una columna. */
export const tiposDe = (formatosDeLaColumna: readonly string[], formatos: readonly Formato[]): string[] => [
  ...new Set(formatos.filter((f) => formatosDeLaColumna.includes(f.codigo)).flatMap((f) => f.tipos)),
];

/** Cuántos equipos tiene el área para una columna; `null` si sus equipos no están en el inventario. */
export function equiposDe(fila: Fila, columna: Columna, formatos: readonly Formato[]): number | null {
  const tipos = tiposDe(columna.formatos, formatos);
  return tipos.length === 0 ? null : tipos.reduce((n, t) => n + (fila.equipos[t] ?? 0), 0);
}

/** Dónde lo marcado no coincide con el inventario, sin lo que ya se dio por bueno. */
export function diferencias({ columnas, filas, confirmadas }: Edicion, formatos: readonly Formato[]): Diferencia[] {
  return filasVisibles(filas).flatMap((fila) =>
    columnasVisibles(columnas).flatMap((columna): Diferencia[] => {
      const equipos = equiposDe(fila, columna, formatos);
      if (equipos === null || equipos > 0 === leToca(fila, columna)) return [];
      const tipo = equipos > 0 ? "sin-marcar" : "sin-equipos";
      const clave = `${claveDeFila(fila)}:${columna.clave}:${tipo}`;
      return confirmadas.includes(clave) ? [] : [{ clave, fila, columna, equipos, tipo }];
    }),
  );
}

const conFila = (e: Edicion, fila: Fila, cambio: (f: Fila) => Fila): Edicion => ({
  ...e,
  filas: e.filas.map((f) => (claveDeFila(f) === claveDeFila(fila) ? cambio(f) : f)),
});

/** Marca una celda, o la deja libre si estaba marcada. */
export const alternar = (e: Edicion, fila: Fila, columna: Columna): Edicion =>
  conFila(e, fila, (f) => ({
    ...f,
    columnas: leToca(f, columna) ? f.columnas.filter((c) => c !== columna.clave) : [...f.columnas, columna.clave],
  }));

export const ponerArea = (e: Edicion, fila: Fila, enLaMatriz: boolean): Edicion =>
  conFila(e, fila, (f) => ({ ...f, enLaMatriz }));

export const marcarEnTodas = (e: Edicion, clave: string): Edicion => ({
  ...e,
  filas: e.filas.map((f) =>
    f.enLaMatriz && !f.columnas.includes(clave) ? { ...f, columnas: [...f.columnas, clave] } : f,
  ),
});

export const cambiarColumna = (e: Edicion, clave: string, cambio: Partial<Omit<Columna, "clave">>): Edicion => ({
  ...e,
  columnas: e.columnas.map((c) => (c.clave === clave ? { ...c, ...cambio } : c)),
});

/** Agrega una columna al final, libre para todas las áreas. */
export function agregarColumna(e: Edicion, nombre: string, formatos: string[]): Edicion {
  const base =
    normal(nombre)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50) || "columna";
  const usadas = new Set(e.columnas.map((c) => c.clave));
  let clave = base;
  for (let n = 2; usadas.has(clave); n++) clave = `${base}-${n}`;
  return { ...e, columnas: [...e.columnas, { clave, nombre: nombre.trim(), formatos, oculta: false }] };
}

/** Por qué no sirve un nombre de columna, o `null`. */
export function problemaDelNombre(nombre: string, columnas: readonly Columna[], clave?: string): string | null {
  if (!nombre.trim()) return "Escriba un nombre.";
  const repetida = columnasVisibles(columnas).some((c) => c.clave !== clave && normal(c.nombre) === normal(nombre));
  return repetida ? "Ya hay una columna con ese nombre." : null;
}

const mismos = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((x) => b.includes(x));

/** Cuántas cosas cambiaron: cada celda, cada columna, cada área y cada diferencia confirmada. */
export function contarCambios(antes: Edicion, ahora: Edicion): number {
  const columnaDe = new Map(antes.columnas.map((c) => [c.clave, c]));
  const filaDe = new Map(antes.filas.map((f) => [claveDeFila(f), f]));
  const columnas = ahora.columnas.filter((c) => {
    const a = columnaDe.get(c.clave);
    return !a || a.nombre !== c.nombre || a.oculta !== c.oculta || !mismos(a.formatos, c.formatos);
  }).length;
  const filas = ahora.filas.reduce((n, f) => {
    const a = filaDe.get(claveDeFila(f));
    if (!a) return n + 1;
    const celdas =
      f.columnas.filter((c) => !a.columnas.includes(c)).length + a.columnas.filter((c) => !f.columnas.includes(c)).length;
    return n + celdas + (a.enLaMatriz === f.enLaMatriz ? 0 : 1);
  }, 0);
  return columnas + filas + ahora.confirmadas.filter((c) => !antes.confirmadas.includes(c)).length;
}

export interface MatrizParaGuardar {
  version: number;
  columnas: Columna[];
  filas: { areas: string[]; columnas: string[] }[];
  confirmadas: string[];
}

export const paraGuardar = (e: Edicion, version: number): MatrizParaGuardar => ({
  version,
  columnas: e.columnas,
  filas: filasVisibles(e.filas).map(({ areas, columnas }) => ({ areas, columnas })),
  confirmadas: e.confirmadas,
});
