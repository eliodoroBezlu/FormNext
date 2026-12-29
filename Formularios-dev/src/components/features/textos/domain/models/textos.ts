/**
 * Textos de la pantalla que administración puede cambiar en Configuración ›
 * Textos. TypeScript puro.
 *
 * Aquí está el **original**, que se muestra si nadie lo cambió o si el servidor
 * no responde. Las claves y los largos son los mismos que en el backend
 * (`textos-editables/domain/textos.ts`), que es el que decide qué se puede
 * guardar: para habilitar uno nuevo hay que agregarlo en los dos.
 */
export const ORIGINALES = {
  "inicio.inspeccion.titulo": "Nueva Inspección",
  "inicio.inspeccion.detalle": "Inspecciones de Seguridad",
  "inicio.herramientas.titulo": "Herramientas",
  "inicio.herramientas.detalle": "Equipos y Accesorios",
  "inicio.planes.titulo": "Planes",
  "inicio.planes.detalle": "Acciones Correctivas",
  "inicio.pgr.titulo": "PGR",
  "inicio.pgr.detalle": "Gestión de Riesgos",
  "inicio.qr.titulo": "Generador QR",
  "inicio.qr.detalle": "Códigos de Equipos",
  "inicio.reportes.titulo": "Métricas",
  "inicio.reportes.detalle": "Gráficas y Analíticas",
  "inicio.reportes-pdf.titulo": "Reportes",
  "inicio.reportes-pdf.detalle": "Historial e Informes",
  "inicio.configuracion.titulo": "Configuración",
  "inicio.configuracion.detalle": "Administración",
  "inicio.mis-inspecciones.titulo": "Carpeta virtual de inspecciones",
  "inicio.mis-inspecciones.detalle": "Por técnico o por área, mes a mes",
  "inicio.charlas.titulo": "Charlas",
  "inicio.charlas.detalle": "Difusiones y asistencia",
  "inicio.matriz-inspecciones.titulo": "Matriz de inspecciones",
  "inicio.matriz-inspecciones.detalle": "Qué inspecciona cada área",
  "inicio.fuera-de-uso.titulo": "Equipos fuera de uso",
  "inicio.fuera-de-uso.detalle": "Por qué y desde cuándo",
  "inicio.linternas.titulo": "Linternas",
  "inicio.linternas.detalle": "Entrega, cambio y pérdidas",
  "inicio.spcc-prestamos.titulo": "Préstamo de SPCC",
  "inicio.spcc-prestamos.detalle": "Arneses y conectores de Oficina Mantenimiento",
  "charlas.pgr.titulo": "PGR",
  "charlas.pgr.detalle": "Las charlas del programa. Cada una se da dos veces para llegar a la mayoría.",
  "charlas.hsdms.titulo": "HSDMS",
  "charlas.hsdms.detalle": "Hojas de seguridad: las programadas del mes o la que usted elija.",
  "charlas.ambiente.titulo": "Medio ambiente",
  "charlas.ambiente.detalle": "Un tema ambiental: el programado del mes o el que usted decida.",
  "charlas.libre.titulo": "Libre",
  "charlas.libre.detalle": "Cualquier otro tema que hayan conversado. Escribe el tema y firman.",
} as const;

export type ClaveDeTexto = keyof typeof ORIGINALES;
export type IdDeBurbuja = ClaveDeTexto extends infer C ? (C extends `inicio.${infer Id}.titulo` ? Id : never) : never;

/** Los textos cambiados, por clave. Los que no están muestran el original. */
export type TextosCambiados = Partial<Record<ClaveDeTexto, string>>;

export const LARGO_MAXIMO = {
  inicio: { titulo: 34, detalle: 45 },
  charlas: { titulo: 24, detalle: 110 },
} as const;

export type Lugar = keyof typeof LARGO_MAXIMO;

export const LUGARES: { id: Lugar; nombre: string }[] = [
  { id: "inicio", nombre: "Burbujas del inicio" },
  { id: "charlas", nombre: "Tarjetas de Charlas" },
];

/** Lo que se edita junto en un lugar: una burbuja o una tarjeta, con sus dos textos. */
export interface Elemento {
  id: string;
  titulo: ClaveDeTexto;
  detalle: ClaveDeTexto;
}

export const elementosDe = (lugar: Lugar): Elemento[] =>
  (Object.keys(ORIGINALES) as ClaveDeTexto[]).flatMap((clave) => {
    const [suLugar, id, parte] = clave.split(".");
    return suLugar === lugar && parte === "titulo"
      ? [{ id, titulo: clave, detalle: `${lugar}.${id}.detalle` as ClaveDeTexto }]
      : [];
  });

export const largoMaximo = (clave: ClaveDeTexto): number => {
  const [lugar, , parte] = clave.split(".");
  return LARGO_MAXIMO[lugar as Lugar][parte as "titulo" | "detalle"];
};

export const textoDe = (cambiados: TextosCambiados, clave: ClaveDeTexto): string =>
  cambiados[clave] || ORIGINALES[clave];

export interface CambioDeTexto {
  /** `null`: mostraba el original. */
  antes: string | null;
  usuario: string;
  fecha: string;
}

export interface TextoConHistorial {
  clave: ClaveDeTexto;
  texto: string | null;
  historial: CambioDeTexto[];
}

export const soloCambiados = (textos: readonly TextoConHistorial[]): TextosCambiados =>
  Object.fromEntries(textos.flatMap((t) => (t.texto ? [[t.clave, t.texto]] : [])));

const limpio = (texto: string): string => texto.replace(/\s+/g, " ").trim();

/** Lo editado que de verdad cambia algo. Igual al original o vacío es «volver al original». */
export function porGuardar(
  guardados: TextosCambiados,
  editados: TextosCambiados,
): { clave: ClaveDeTexto; texto: string }[] {
  return (Object.entries(editados) as [ClaveDeTexto, string][]).flatMap(([clave, valor]) => {
    const texto = limpio(valor) === ORIGINALES[clave] ? "" : limpio(valor);
    return texto === (guardados[clave] ?? "") ? [] : [{ clave, texto }];
  });
}
