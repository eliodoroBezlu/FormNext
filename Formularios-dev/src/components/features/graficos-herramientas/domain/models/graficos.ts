import type { ClaseDeEstado } from "@/lib/inventario/estadoEquipo";

/**
 * Los datos de los gráficos de herramientas, tal como los calcula el servidor
 * (`inspection-herra-equipos/domain/graficos-herramientas.ts`). TypeScript puro.
 */

export interface FiltrosDeGraficos {
  anio: number;
  mes: number;
  superintendencia: string;
  area: string;
  tipo: string;
  codigo: string;
}

export interface PuntoDeTendencia {
  /** AAAA-MM */
  mes: string;
  porcentaje: number | null;
  esMesDeParada: boolean;
}

export interface GraficosHerramientas {
  resumen: {
    inspecciones: number;
    esperadas: number;
    alDia: number;
    atrasadas: number;
    inoperativas: number;
    sinEquipoReconocido: number;
  };
  porArea: { area: string; inspeccionadas: number; atrasadas: number }[];
  tendencia: PuntoDeTendencia[];
  primerMes: string | null;
  estados: { clase: ClaseDeEstado; cantidad: number }[];
  preguntas: { pregunta: string; veces: number }[];
  reincidentes: { id: string; codigo: string; veces: number }[];
  certificaciones: { vencidas: number; en30: number; en60: number; en90: number };
  inspectores: { inspector: string; inspecciones: number }[];
  opciones: { tipos: string[]; areas: string[]; superintendencias: string[] };
}

export interface FilaDeDetalle {
  id: string;
  codigo: string;
  descripcion?: string;
  inspecciones: number;
  ultima: string | null;
  ultimaInspeccionId: string | null;
  inspector: string | null;
  estado: ClaseDeEstado;
  atrasada: boolean;
}

export interface HistorialDeHerramienta {
  herramienta: {
    id: string;
    codigo: string;
    descripcion?: string;
    marca?: string;
    modelo?: string;
    serie?: string;
    area?: string;
    estado: ClaseDeEstado;
    /** Ya en palabras: «mensual», «solo en parada de planta»… */
    frecuencia: string | null;
  };
  inspecciones: number;
  vecesInoperativa: number;
  fallaMasRepetida: string | null;
  inoperativaDesde: string | null;
  filas: {
    id: string;
    fecha: string;
    resultado: "operativo" | "inoperativo" | "mantenimiento";
    observacion: string;
    inspector: string;
  }[];
}

export const NOMBRES_MES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export const ETIQUETA_DE_ESTADO: Record<ClaseDeEstado, string> = {
  operativo: "Operativo",
  inoperativo: "Inoperativo",
  mantenimiento: "Mantenimiento",
  "de-baja": "De baja",
  "parada-de-planta": "Parada de planta",
};

/** Redondeado; `null` si no había nada que inspeccionar. */
export const porcentaje = (parte: number, total: number): number | null =>
  total > 0 ? Math.round((parte / total) * 100) : null;

/** «2026-07» → «jul 26»; `largo` → «Julio de 2026». */
export function nombreDeMes(mes: string, largo = false): string {
  const [anio, m] = mes.split("-");
  const nombre = NOMBRES_MES[Number(m) - 1];
  if (!nombre) return mes;
  return largo ? `${nombre} de ${anio}` : `${nombre.slice(0, 3).toLowerCase()} ${anio.slice(2)}`;
}

const entero = (texto: string | null, min: number, max: number): number | null => {
  const n = Number(texto);
  return texto && Number.isInteger(n) && n >= min && n <= max ? n : null;
};

/** Los filtros viajan en la dirección: al volver del historial siguen puestos. */
export function filtrosDesde(params: { get(clave: string): string | null }, hoy: Date): FiltrosDeGraficos {
  return {
    anio: entero(params.get("anio"), 2020, 2100) ?? hoy.getFullYear(),
    mes: entero(params.get("mes"), 1, 12) ?? hoy.getMonth() + 1,
    superintendencia: params.get("superintendencia") ?? "",
    area: params.get("area") ?? "",
    tipo: params.get("tipo") ?? "",
    codigo: params.get("codigo") ?? "",
  };
}

/** Solo lo que tiene valor. */
export function comoConsulta(datos: Partial<FiltrosDeGraficos> & Record<string, string | number | undefined>): string {
  const p = new URLSearchParams();
  for (const [clave, valor] of Object.entries(datos)) {
    if (valor !== undefined && valor !== "") p.set(clave, String(valor));
  }
  return p.toString();
}
