/**
 * Cobertura mensual de una plantilla en un área: qué equipos del inventario
 * tocaba inspeccionar, cuáles se inspeccionaron y cuáles faltan. La calcula el
 * backend (`inspection-herra-equipos/domain/cobertura-del-mes.ts`); aquí solo
 * la forma y cómo se cuenta. TypeScript puro.
 */

export interface PendienteCobertura {
  id: string;
  codigo: string;
  descripcion?: string;
  ubicacion?: string;
  /** La última vez que se inspeccionó, o `null` si nunca. */
  ultimaInspeccion: string | null;
}

export interface InspeccionSinEquipo {
  id: string;
  codigos: string[];
  fecha: string;
  inspector?: string;
}

export interface CoberturaDelMes {
  aplica: true;
  templateCode: string;
  area: string;
  anio: number;
  mes: number;
  esMesDeParada: boolean;
  esperados: number;
  inspeccionados: number;
  pendientes: PendienteCobertura[];
  noSeEsperan: {
    inoperativos: number;
    mantenimiento: number;
    deBaja: number;
    paradaDePlanta: number;
  };
  sinEquipoReconocido: InspeccionSinEquipo[];
}

/** Sin cobertura: la plantilla no tiene frecuencia mensual, es pre-uso… */
export interface SinCobertura {
  aplica: false;
  motivo: string;
}

export type RespuestaCobertura = CoberturaDelMes | SinCobertura;

/** Desde cuántos días de atraso se pinta en rojo. */
export const DIAS_DE_ATRASO_GRAVE = 40;

/** Porcentaje inspeccionado, redondeado. Sin equipos esperados no hay nada que cubrir: 100. */
export const porcentajeCubierto = (c: Pick<CoberturaDelMes, "esperados" | "inspeccionados">): number =>
  c.esperados === 0 ? 100 : Math.round((c.inspeccionados / c.esperados) * 100);

const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Días enteros desde una fecha; `null` si no hay fecha. */
export function diasDesde(fecha: string | null, hoy: Date = new Date()): number | null {
  if (!fecha) return null;
  const t = new Date(fecha).getTime();
  if (Number.isNaN(t)) return null;
  return Math.max(0, Math.floor((hoy.getTime() - t) / MS_POR_DIA));
}

/** «nunca», «hoy», «hace 1 día», «hace 33 días». */
export function textoAtraso(dias: number | null): string {
  if (dias === null) return "nunca";
  if (dias === 0) return "hoy";
  return dias === 1 ? "hace 1 día" : `hace ${dias} días`;
}

/** Si un pendiente está muy atrasado (o nunca se inspeccionó). */
export const esAtrasoGrave = (dias: number | null): boolean => dias === null || dias > DIAS_DE_ATRASO_GRAVE;

/** Lo mínimo de una plantilla para saber si tiene cobertura mensual. */
export interface PlantillaParaCobertura {
  code: string;
  name?: string;
  tiposEquipo?: string[];
  frecuencia?: { unidad: string; activa?: boolean };
  controlDeUsos?: { activo?: boolean };
}

/**
 * Las plantillas con cobertura mensual, una por código: conectadas a tipos de
 * equipo, con frecuencia mensual activa y sin control de usos (las pre-uso no
 * tienen pendientes). Misma regla que el backend.
 */
export function plantillasConCobertura<T extends PlantillaParaCobertura>(plantillas: readonly T[]): T[] {
  const porCodigo = new Map<string, T>();
  for (const p of plantillas) {
    const mensual = p.frecuencia?.activa === true && p.frecuencia?.unidad === "mensual";
    if (mensual && (p.tiposEquipo?.length ?? 0) > 0 && !p.controlDeUsos?.activo && !porCodigo.has(p.code))
      porCodigo.set(p.code, p);
  }
  return [...porCodigo.values()];
}
