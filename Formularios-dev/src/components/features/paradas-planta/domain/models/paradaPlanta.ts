/**
 * Calendario de paradas de planta: los meses en que hay parada, de toda la
 * planta. En esos meses se inspeccionan, sin excepción, los equipos en estado
 * «Parada de planta»; los demás meses quedan reservados y no cuentan como
 * pendientes (`lib/inventario/estadoEquipo.ts`).
 *
 * TypeScript «borrable» (sin imports en tiempo de ejecución): sus pruebas
 * corren con `yarn test`.
 */

export interface ParadaPlanta {
  _id: string;
  anio: number;
  /** 1–12 */
  mes: number;
  nota?: string;
  creadoPor?: string;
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

/** «Marzo 2027». */
export const nombreDeParada = (p: Pick<ParadaPlanta, "anio" | "mes">): string =>
  `${NOMBRES_MES[p.mes - 1] ?? "?"} ${p.anio}`;

/** Años para anotar una parada: el actual y los dos siguientes. */
export const añosParaAnotar = (hoy: Date = new Date()): number[] => [0, 1, 2].map((n) => hoy.getFullYear() + n);

/** Las paradas por año, en orden cronológico. */
export function paradasPorAño(paradas: readonly ParadaPlanta[]): { anio: number; paradas: ParadaPlanta[] }[] {
  const grupos = new Map<number, ParadaPlanta[]>();
  for (const p of [...paradas].sort((a, b) => a.anio - b.anio || a.mes - b.mes)) {
    grupos.set(p.anio, [...(grupos.get(p.anio) ?? []), p]);
  }
  return [...grupos].map(([anio, lista]) => ({ anio, paradas: lista }));
}

/** Si la parada ya pasó (mes anterior al actual). */
export const yaPaso = (p: Pick<ParadaPlanta, "anio" | "mes">, hoy: Date = new Date()): boolean =>
  p.anio * 12 + p.mes < hoy.getFullYear() * 12 + hoy.getMonth() + 1;

/** Si la parada es este mes. */
export const esEsteMes = (p: Pick<ParadaPlanta, "anio" | "mes">, hoy: Date = new Date()): boolean =>
  p.anio === hoy.getFullYear() && p.mes === hoy.getMonth() + 1;

/** Cuántas herramientas tienen definida su frecuencia y si se sigue preguntando. */
export interface ResumenFrecuencia {
  preguntarFrecuencia: boolean;
  total: number;
  cotidiano: number;
  paradaDePlanta: number;
  sinDefinir: number;
}
