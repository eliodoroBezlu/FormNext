/**
 * Charlas y sus listas de asistencia 1.01.P02.F03. TypeScript puro: se prueba
 * con `yarn test`. Los tipos son los que entrega el módulo `charlas` del backend.
 */

export type TipoCharla = "pgr" | "hsdms" | "ambiente" | "libre";
export type TipoConCatalogo = "pgr" | "hsdms";
export type TipoReunion = "informativa" | "coordinacion" | "analisis-critico" | "otro";

export interface Mes {
  anio: number;
  /** 1–12 */
  mes: number;
}

export interface Material {
  modo: "archivo" | "enlace";
  url: string;
  nombre?: string;
  peso?: number;
  actualizadoEn?: string;
}

export interface Charla {
  _id: string;
  tipo: TipoConCatalogo;
  titulo: string;
  detalle?: string;
  material?: Material;
  codigo: string;
}

export interface CharlaElegida {
  charlaId: string;
  grupoId?: string;
}

/** Una HSDMS o un tema ambiental fijado para un mes. */
export interface Programada {
  /** La hoja de seguridad; en medio ambiente no hay. */
  charlaId?: string;
  tema: string;
}

export interface ProgramadaDelMes extends Programada {
  tipo: "hsdms" | "ambiente";
  /** Los días en que se dio, en orden. Vacío si todavía no. */
  dias: string[];
}

export interface MetaDelMes extends Mes {
  area: string;
  pgr: CharlaElegida[];
  /** Cuántas en total: las programadas y las que elige el facilitador. */
  hsdms: number;
  ambiente: number;
  hsdmsProgramadas?: Programada[];
  ambienteProgramadas?: Programada[];
}

/** Lo que se manda a guardar: de las hojas, el id; de los temas, el texto. */
export interface MetaParaGuardar extends Omit<MetaDelMes, "hsdmsProgramadas" | "ambienteProgramadas"> {
  hsdmsProgramadas: string[];
  ambienteProgramadas: string[];
  restoDelAnio?: boolean;
}

export type EstadoCharla = "dada" | "atrasada" | "falta" | "pendiente" | "por-venir";
export type SituacionMes = "completo" | "incompleto" | "en-curso" | "por-venir" | "sin-meta";

export interface AvanceMes extends Mes {
  pgr: EstadoCharla[];
  hsdms: EstadoCharla[];
  ambiente: EstadoCharla[];
  libres: number;
  faltan: number;
  situacion: SituacionMes;
}

export interface CharlaDelPgr {
  charlaId: string;
  titulo: string;
  grupo: string;
  total: number;
  alcanzados: number;
  /** Firmaron, pero son de otra empresa y no suman. */
  otrasEmpresas: number;
  difusiones: { id: string; dia: string }[];
  /** Desde cuándo conviene dar la 2ª, si ya se dio la 1ª. */
  segundaDesde: string | null;
}

export interface VistaMes {
  area: string;
  avance: AvanceMes;
  pgr: CharlaDelPgr[];
  programadas: ProgramadaDelMes[];
  otras: { id: string; dia: string; tipo: TipoCharla; tema: string; organizador: string; firmas: number }[];
  abiertas: { id: string; tipo: TipoCharla; tema: string; dia: string; vez?: number }[];
}

export interface Pendiente extends Mes {
  tipo: "pgr" | "hsdms" | "ambiente";
  charlaId?: string;
  tema?: string;
  cantidad: number;
}

export interface VistaInicio extends VistaMes {
  dia: string;
  /** Último día para dar una 1ª difusión y que la 2ª caiga en el mismo mes. */
  limite: string;
  pendientes: Pendiente[];
}

export interface VistaGestion {
  area: string;
  anio: number;
  hoy: Mes;
  meses: AvanceMes[];
  resumen: { dadas: number; debian: number };
}

export interface Persona {
  /** `t:<id>` del padrón o `c:<id>` de contratistas. */
  persona: string;
  nombre: string;
  ci: string;
  empresa: string;
  gerencia: string;
  cargo: string;
}

export interface FirmaEnLista extends Persona {
  _id: string;
  cuenta: boolean;
  firma: { imagen: string; firmadoEn: string };
}

export interface Difusion extends Mes {
  _id: string;
  tipo: TipoCharla;
  charlaId?: string;
  tema: string;
  notas?: string;
  area: string;
  dia: string;
  inicio: string;
  fin?: string;
  lugar: string;
  organizador: string;
  /** Quién es, si se lo eligió del padrón: así firma una sola vez. */
  organizadorPersona?: string;
  vez?: number;
  grupoNombre: string;
  grupo: { trabajadorId: string; nombre: string }[];
  tipoReunion: TipoReunion;
  observaciones?: string;
  estado: "abierta" | "cerrada" | "anulada";
  motivoAnulacion?: string;
}

/** Un área para elegir. Las que dan sus charlas juntas vienen como una sola. */
export interface AreaDeCharlas {
  nombre: string;
  /** Las áreas del maestro que reúne. */
  incluye: string[];
}

/** Una fila de la lista: alguien que debe firmar, que ya firmó, o las dos cosas. */
export interface FilaDeLista {
  persona: Persona;
  firma?: FirmaEnLista;
}

/**
 * Las filas para firmar: primero los que deben estar, en su orden y sin moverse
 * de lugar al firmar, y después los que firmaron sin ser de ese grupo.
 */
export function filasDeLaLista(personal: readonly Persona[], asistencias: readonly FirmaEnLista[]): FilaDeLista[] {
  const firmas = new Map(asistencias.map((a) => [a.persona, a]));
  const esperados = new Set(personal.map((p) => p.persona));
  return [
    ...personal.map((persona) => ({ persona, firma: firmas.get(persona.persona) })),
    ...asistencias.filter((a) => !esperados.has(a.persona)).map((a) => ({ persona: a, firma: a })),
  ];
}

export interface Cumplimiento {
  firmaron: number;
  /** El personal del área (o el grupo de la charla); 0 si la lista no lo guardó. */
  total: number;
  otrasEmpresas: number;
}

/**
 * Cuántos firmaron sobre el personal del área. El total es fijo, pero lo cubre
 * cualquiera de MSC aunque sea de otra área: 7 del área y 2 de otra son 9 de 10.
 * Los de otras empresas van aparte.
 */
export function cumplimiento({ difusion, personal, asistencias }: Pick<Lista, "difusion" | "personal" | "asistencias">): Cumplimiento {
  const esperados = new Set(
    personal.length > 0 ? personal.map((p) => p.persona) : difusion.grupo.map((m) => `t:${m.trabajadorId}`),
  );
  const suman = asistencias.filter((a) => esperados.has(a.persona) || a.empresa.trim().toUpperCase() === "MSC").length;
  return {
    firmaron: esperados.size > 0 ? Math.min(suman, esperados.size) : suman,
    total: esperados.size,
    otrasEmpresas: asistencias.length - suman,
  };
}

/** El área de charlas de un nombre del maestro (o de charlas); vacío si no está. */
export const areaElegible = (areas: readonly AreaDeCharlas[], nombre: string | null | undefined): string =>
  areas.find((a) => a.nombre === nombre || a.incluye.includes(nombre ?? ""))?.nombre ?? "";

const paraComparar = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Quienes tienen todas las palabras escritas, en cualquier orden y sin tildes. */
export function personasQueCoinciden(personas: readonly Persona[], texto: string): Persona[] {
  const palabras = paraComparar(texto).split(/\s+/).filter(Boolean);
  return personas.filter((p) => palabras.every((w) => paraComparar(`${p.nombre} ${p.ci}`).includes(w)));
}

export interface Lista {
  difusion: Difusion;
  asistencias: FirmaEnLista[];
  /** Quiénes deben firmar; vacío si la lista ya no está abierta. */
  personal: Persona[];
  /** Para abrir el material de la charla; sin esto, no tiene. */
  codigoMaterial?: string;
}

export interface DatosContratista {
  ci: string;
  nombre: string;
  empresa: string;
  gerencia?: string;
  cargo: string;
}

export interface DatosParaEmpezar extends Mes {
  tipo: TipoCharla;
  charlaId?: string;
  tema?: string;
  notas?: string;
  area: string;
  lugar: string;
  organizador: string;
  organizadorPersona?: string;
}

export interface ActividadPgr {
  pgrId: string;
  pgr: string;
  superintendencia: string;
  actividadId: string;
  descripcion: string;
  areas: string[];
}

export const NOMBRE_TIPO: Record<TipoCharla, string> = {
  pgr: "PGR",
  hsdms: "HSDMS",
  ambiente: "Medio ambiente",
  libre: "Libre",
};

export const TIPOS_REUNION: { valor: TipoReunion; nombre: string }[] = [
  { valor: "informativa", nombre: "Informativa" },
  { valor: "coordinacion", nombre: "Coordinación" },
  { valor: "analisis-critico", nombre: "Análisis crítico" },
  { valor: "otro", nombre: "Otro" },
];

/** El cierre de una lista. Sin `firma` cuando el organizador ya firmó en ella. */
export interface CierreDeLista {
  tipoReunion: TipoReunion;
  observaciones?: string;
  firma?: string;
}

export const claveDeProgramada = (p: Programada): string => p.charlaId ?? paraComparar(p.tema).trim();

/** Si un tema ya está entre los programados, escrito como sea. */
export const yaEstaProgramada = (tema: string, programadas: readonly Programada[]): boolean =>
  programadas.some((p) => paraComparar(p.tema).trim() === paraComparar(tema).trim());

/** «Dada el 05/01» o «Dada 2 veces, la última el 12/01». */
export const cuandoSeDio = (dias: readonly string[]): string =>
  dias.length === 1
    ? `Dada el ${diaYMes(dias[0])}`
    : `Dada ${dias.length} veces, la última el ${diaYMes(dias[dias.length - 1])}`;

const seDio = (e: EstadoCharla) => e === "dada" || e === "atrasada";

/** «2 de 3»: las dadas sobre la meta. */
export const dadasDe = (estados: readonly EstadoCharla[]): string =>
  `${estados.filter(seDio).length} de ${estados.length}`;

export const cuantasFaltan = (estados: readonly EstadoCharla[]): number => estados.filter((e) => !seDio(e)).length;

/** Lo que dice la tarjeta de un mes en la vista de la gestión. */
export function resumenDelMes(m: AvanceMes): { texto: string; tono: "bien" | "mal" | "neutro" } {
  switch (m.situacion) {
    case "completo":
      return { texto: "Completo", tono: "bien" };
    case "incompleto":
      return { texto: m.faltan === 1 ? "Faltó 1" : `Faltaron ${m.faltan}`, tono: "mal" };
    case "en-curso":
      return { texto: "En curso", tono: "neutro" };
    case "por-venir":
      return { texto: "Por venir", tono: "neutro" };
    case "sin-meta":
      return { texto: "Sin metas", tono: "neutro" };
  }
}

export interface Recomendacion {
  charlaId: string;
  titulo: string;
  vez: 1 | 2;
  /** Desde cuándo conviene; `null` si es cualquier día. */
  desde: string | null;
  paraHoy: boolean;
  motivo: string;
}

/**
 * Qué charla del PGR conviene dar ahora. Mientras no haya roster cargado, sale
 * de la regla que vale para 14×7 y 7×7: la 2ª va una semana después de la 1ª,
 * cuando ya volvieron los que estaban de descanso.
 */
export function recomendaciones(vista: Pick<VistaInicio, "pgr" | "dia" | "limite">): Recomendacion[] {
  const { pgr, dia, limite } = vista;
  return pgr
    .filter((c) => c.difusiones.length < 2)
    .map((c): Recomendacion => {
      if (c.segundaDesde) {
        const paraHoy = c.segundaDesde <= dia;
        return {
          charlaId: c.charlaId,
          titulo: c.titulo,
          vez: 2,
          desde: c.segundaDesde,
          paraHoy,
          motivo: paraHoy
            ? "Ya volvieron los que estaban de descanso en la 1ª."
            : "Ese día ya habrán vuelto los que estaban de descanso.",
        };
      }
      return {
        charlaId: c.charlaId,
        titulo: c.titulo,
        vez: 1,
        desde: null,
        paraHoy: true,
        motivo:
          dia <= limite
            ? `Conviene darla hasta el ${diaCorto(limite)}: así la 2ª también cae en este mes.`
            : "La 2ª caerá en el mes siguiente y quedará como atrasada.",
      };
    })
    .sort((a, b) => Number(b.paraHoy) - Number(a.paraHoy) || b.vez - a.vez || (a.desde ?? "").localeCompare(b.desde ?? ""));
}

const sinTildes = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ ]/g, " ")
    .trim();

const VACIAS = new Set(["para", "como", "sobre", "ante", "desde", "entre", "esta", "este", "los", "las", "del", "con", "por", "una"]);

/**
 * La charla del PGR que ya trata ese tema, para no registrarla dos veces. Basta
 * con que coincidan todas sus palabras, o dos si tiene más.
 */
export function yaEstaEnElPgr<T extends { titulo: string }>(tema: string, charlas: readonly T[]): T | null {
  const palabras = (t: string) => sinTildes(t).split(/\s+/).filter((p) => p.length > 2 && !VACIAS.has(p));
  const escritas = new Set(palabras(tema));
  if (escritas.size === 0) return null;
  return (
    charlas.find((c) => {
      const suyas = palabras(c.titulo);
      const comunes = suyas.filter((p) => escritas.has(p)).length;
      return suyas.length > 0 && comunes >= Math.min(2, suyas.length);
    }) ?? null
  );
}

const NOMBRES_MES = [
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
];

export const nombreDelMes = (mes: number): string => NOMBRES_MES[mes - 1] ?? "";
export const mesYAnio = ({ anio, mes }: Mes): string => `${nombreDelMes(mes)} ${anio}`;

/** Suma o resta meses, cruzando de año. */
export function moverMes({ anio, mes }: Mes, n: number): Mes {
  const total = anio * 12 + (mes - 1) + n;
  return { anio: Math.floor(total / 12), mes: (total % 12) + 1 };
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** «jueves 14» a partir de `2027-01-14`. */
export function diaCorto(dia: string): string {
  const f = new Date(`${dia}T00:00:00Z`);
  return `${DIAS[f.getUTCDay()]} ${f.getUTCDate()}`;
}

/** «14/01» a partir de `2027-01-14`. */
export const diaYMes = (dia: string): string => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;

/** Día en Bolivia como `AAAA-MM-DD`: la tablet puede tener otra zona horaria. */
export const hoyEnBolivia = (ahora: Date = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);

export const mesDeDia = (dia: string): Mes => ({ anio: Number(dia.slice(0, 4)), mes: Number(dia.slice(5, 7)) });

export const horaEnBolivia = (fecha: string): string =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/La_Paz",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(fecha));

/** «2,4 MB» */
export function pesoLegible(bytes: number): string {
  const mb = bytes / 1024 / 1024;
  return mb >= 1 ? `${mb.toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
