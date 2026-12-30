/**
 * Texto **original** de cada uno que administración puede cambiar: se muestra si
 * nadie lo cambió o si el servidor no responde. Los lugares y los largos son los
 * mismos que en el backend (`textos-editables/domain/textos.ts`), que es el que
 * decide qué se puede guardar. TypeScript puro.
 *
 * Se cambian en Configuración › Textos o con el lápiz de «Editar textos». Para
 * habilitar otro: se agrega aquí y se muestra con `<TextoEditable clave>`.
 */
export const ORIGINALES = {
  // Burbujas del inicio y tarjetas de Charlas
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

  // Menú lateral
  "menu.seccion-principal.titulo": "Mantenimiento Planta",
  "menu.inicio.titulo": "Dashboard",
  "menu.config.titulo": "Configuración",
  "menu.formularios-de-inspeccion.titulo": "Formularios de Inspección de Seguridad",
  "menu.form-herra-equipos.titulo": "Inspección de herramientas y equipos",
  "menu.mis-inspecciones.titulo": "Mis Inspecciones",
  "menu.plan-accion.titulo": "Planes de acción",
  "menu.matriz-riesgos.titulo": "Matriz de Riesgos",
  "menu.pgr.titulo": "PGR",
  "menu.charlas.titulo": "Charlas",
  "menu.linternas.titulo": "Linternas",
  "menu.monitoreo-equipos.titulo": "Monitoreo de equipos",
  "menu.servicio-formularios.titulo": "Servicio de formularios (pruebas)",
  "menu.seccion-analisis.titulo": "Análisis",
  "menu.graphics.titulo": "Gráficos",
  "menu.graphics-emergencyinspections.titulo": "Sistemas de emergencia",
  "menu.graphics-inspectionschedule.titulo": "IRO's ISOP",
  "menu.graphics-herramientas.titulo": "Herramientas y equipos",
  "menu.graphics-pgr.titulo": "PGR's",
  "menu.reports.titulo": "Reportes",
  "menu.reports-sistemas-de-emergencia.titulo": "Sistemas de emergencia",
  "menu.reports-report-iro-isop.titulo": "IRO's ISOP",
  "menu.reports-report-herra-equipos.titulo": "Herramientas y equipos",

  // Tarjetas de Configuración
  "configuracion.iro-isop.titulo": "Inspecciones IRO's e ISOP",
  "configuracion.iro-isop.detalle": "Configura tus inspecciones y personaliza los formularios",
  "configuracion.extintores.titulo": "Configuración de Extintores",
  "configuracion.extintores.detalle": "Gestiona tipos, ubicaciones y mantenimientos de extintores",
  "configuracion.tag.titulo": "TAG",
  "configuracion.tag.detalle": "Configura y administra los TAG",
  "configuracion.area.titulo": "Áreas",
  "configuracion.area.detalle": "Configura y administra las áreas",
  "configuracion.superintendencia.titulo": "Superintendencia",
  "configuracion.superintendencia.detalle": "Configura y administra las superintendencias",
  "configuracion.trabajador.titulo": "Trabajador y Usuario",
  "configuracion.trabajador.detalle": "Configura al trabajador y el usuario",
  "configuracion.herramientas.titulo": "Formularios de herramientas y equipos",
  "configuracion.herramientas.detalle": "Las preguntas y los datos que pide cada formulario",
  "configuracion.inventario-equipos.titulo": "Inventario de Equipos y Herramientas",
  "configuracion.inventario-equipos.detalle": "Administra el listado de herramientas, ubicaciones, clasificaciones y especificaciones dinámicas",
  "configuracion.matriz-inspecciones.titulo": "Matriz de inspecciones",
  "configuracion.matriz-inspecciones.detalle": "Qué inspecciona cada área: se marca lo que le toca y lo demás queda libre",
  "configuracion.paradas-planta.titulo": "Paradas de planta",
  "configuracion.paradas-planta.detalle": "Los meses con parada de planta: en ellos se inspeccionan los equipos en estado «Parada de planta»",
  "configuracion.inspecciones-gestion.titulo": "Gestión de inspecciones de herramientas y equipos",
  "configuracion.inspecciones-gestion.detalle": "Configura y administra las inspecciones de herramientas y equipos",
  "configuracion.auditoria.titulo": "Auditoría",
  "configuracion.auditoria.detalle": "Quién hizo qué y cuándo. Se registra todo lo que modifica el sistema; las consultas de solo lectura no",
  "configuracion.textos.titulo": "Textos",
  "configuracion.textos.detalle": "Cambia lo que dicen las burbujas, el menú y los títulos, sin publicar una versión nueva",
  "configuracion.bienvenida.titulo": "Pantalla de bienvenida",
  "configuracion.bienvenida.detalle": "Qué se ve mientras el sistema abre: mensaje, animación, consejos de seguridad y avisos por área",
  "configuracion.inventario-lista.titulo": "Gestión de Equipos",
  "configuracion.inventario-lista.detalle": "Administra el listado de herramientas, cantidades, marcas y estado",
  "configuracion.inventario-ubicaciones.titulo": "Ubicaciones",
  "configuracion.inventario-ubicaciones.detalle": "Gestiona los lugares físicos de almacenamiento y uso de los equipos",
  "configuracion.inventario-clasificaciones.titulo": "Clasificaciones",
  "configuracion.inventario-clasificaciones.detalle": "Configura las familias y agrupaciones de las herramientas",
  "configuracion.inventario-config-formulario.titulo": "Tipos de equipo",
  "configuracion.inventario-config-formulario.detalle": "Las herramientas y equipos que se cargan en el inventario y las características que pide cada uno",

  // Título y explicación de cada pantalla
  "pagina.areas.titulo": "Gestión de Áreas",
  "pagina.bienvenida.titulo": "Pantalla de bienvenida",
  "pagina.bienvenida.detalle": "Lo que se ve mientras el sistema abre la sesión.",
  "pagina.extintores.titulo": "Gestión de Extintores",
  "pagina.clasificaciones.titulo": "Gestión de Clasificaciones de Herramientas",
  "pagina.plantillas-iro-isop.titulo": "Sistema de Formularios de Inspección",
  "pagina.plantillas-iro-isop.detalle": "Gestiona plantillas y formularios personalizados",
  "pagina.matriz-inspecciones.titulo": "Matriz de inspecciones",
  "pagina.matriz-inspecciones.detalle": "Toque una celda para marcar lo que inspecciona cada área o dejarlo libre. Lo libre se puede inspeccionar igual. Toque el nombre de una columna o de un área para cambiarla o quitarla.",
  "pagina.paradas-planta.titulo": "Paradas de planta",
  "pagina.paradas-planta.detalle": "Los meses en que hay parada de planta.",
  "pagina.superintendencias.titulo": "Gestión de Superintendencias",
  "pagina.tags.titulo": "Gestión de Tags",
  "pagina.trabajadores.titulo": "Trabajadores",
  "pagina.control-semestral.titulo": "Control Semestral de Formularios",
  "pagina.graficos-pgr.titulo": "Dashboard Gerencial",
  "pagina.graficos-pgr.detalle": "Reportes y Análisis de Gestión de Actividades",
  "pagina.linternas-aprobaciones.titulo": "Reposiciones por pérdida",
  "pagina.linternas-aprobaciones.detalle": "Nada se entrega hasta que se apruebe.",
  "pagina.linternas.titulo": "Entrega de linternas",
  "pagina.linternas.detalle": "Dotación, cambio y reposición por pérdida.",
  "pagina.linternas-reportes.titulo": "Reportes de linternas",
  "pagina.linternas-reportes.detalle": "Cobertura de la dotación, dónde se pierden y si el consumo cuadra.",
  "pagina.linternas-stock.titulo": "Stock de linternas",
  "pagina.linternas-stock.detalle": "Las devueltas no vuelven al stock: están averiadas. Solo sube con un ingreso.",
  "pagina.matriz-riesgos-importar.titulo": "Importar matriz de riesgos",
  "pagina.matriz-riesgos-importar.detalle": "Formulario 1.02.P06.F01. El sistema recalcula la metodología y compara sus resultados con los del archivo antes de guardar nada.",
  "pagina.carpeta-virtual.titulo": "Carpeta virtual de inspecciones",
  "pagina.inicio-servicios.titulo": "Servicios",
  "pagina.planes-accion.titulo": "Gestión de Planes de Acción",
  "pagina.reporte-herramientas.titulo": "Gestión de Inspecciones - Herramientas y Equipos",
  "pagina.reporte-iro-isop.titulo": "Gestión de Instancias IRO - ISOP",
  "pagina.reporte-emergencia.titulo": "Lista de Inspecciones",
  "pagina.auditoria.titulo": "Auditoría",
  "pagina.auditoria.detalle": "Todo lo que modifica el sistema queda aquí. Las consultas de solo lectura no se registran, y las contraseñas nunca se guardan.",
  "pagina.charlas-tipos.titulo": "¿Qué tipo de charla va a dar?",
  "pagina.charlas-material.titulo": "Material de las charlas",
  "pagina.inicio-actividad.titulo": "Actividad Reciente",
  "pagina.fuera-de-uso.titulo": "Equipos fuera de uso",
  "pagina.fuera-de-uso.detalle": "Los que están Inoperativos o en Mantenimiento. Un supervisor ve los de su área.",
  "pagina.graficos-herramientas.titulo": "Herramientas y equipos",
  "pagina.gestion-inspecciones.titulo": "Gestión de Inspecciones",
  "pagina.plantillas-herramientas.titulo": "Gestión de plantillas",
  "pagina.plantillas-herramientas.detalle": "Crea, edita y gestiona tus plantillas de formularios",
  "pagina.inventario.titulo": "Inventario de Herramientas y Equipos",
  "pagina.tipos-equipo.titulo": "Tipos de equipo",
  "pagina.tipos-equipo.detalle": "Las herramientas y equipos que se cargan en el inventario y lo que se pide de cada uno.",
  "pagina.matrices-riesgo.titulo": "Matrices de Riesgo",
  "pagina.matrices-riesgo.detalle": "Identificación y evaluación de riesgos por área (1.02.P06.F01)",
  "pagina.pgr-aprobacion.titulo": "Flujo de Aprobación",
  "pagina.pgr-aprobacion.detalle": "Revisión del Plan de Actividades",
  "pagina.pgr-catalogos.titulo": "Catálogos del PGR",
  "pagina.pgr-catalogos.detalle": "Lo que ofrecen los formularios de actividad. Nada se borra: se desactiva, para no dejar sin explicación a las actividades ya cargadas que lo usan.",
  "pagina.pgr.titulo": "Gestión de Planes PGR",
  "pagina.pgr-seguimiento.titulo": "Seguimiento y Ejecución",
  "pagina.pgr-seguimiento.detalle": "Tablero de Control de Actividades",
  "pagina.prestamos-spcc.titulo": "Préstamo de SPCC",
  "pagina.prestamos-spcc.detalle": "Equipos de protección contra caídas de Oficina Mantenimiento",
  "pagina.qr.titulo": "Generador de Códigos QR",
  "pagina.qr.detalle": "Convierte cualquier URL en un código QR de alta calidad",
  "pagina.ubicaciones.titulo": "Gestión de Ubicaciones",
  "pagina.inventario-inicio.titulo": "Configuración de Inventario de Equipos",
  "pagina.inventario-inicio.detalle": "Personaliza y gestiona las herramientas, catálogos y especificaciones del sistema de inventario",
  "pagina.formularios.titulo": "Formularios de Inspección",
  "pagina.formularios.detalle": "Selecciona un formulario para completar",
  "pagina.configuracion.titulo": "Configuración",
  "pagina.configuracion.detalle": "Administra todas las configuraciones de tu cuenta y aplicación desde un solo lugar",
  "pagina.charlas.titulo": "Charlas",
  "pagina.charlas-configuracion.titulo": "¿Qué charlas debe dar el área?",
  "pagina.charlas-pgr.titulo": "Charlas del PGR",
  "pagina.charlas-pgr.detalle": "Cada una se da dos veces, con una semana entre una y otra: así también llega a los que estaban de descanso.",
  "pagina.charlas-hsdms.titulo": "HSDMS",
  "pagina.charlas-ambiente.titulo": "Medio ambiente",
  "pagina.charlas-libre.titulo": "Charla libre",
  "pagina.charlas-libre.detalle": "Sin meta ni recomendaciones: deja constancia del tema y de quiénes estuvieron.",

  // Secciones de Charlas
  "pagina.charlas-programadas.titulo": "Programadas para",
  "pagina.charlas-programadas.detalle": "HSDMS y medio ambiente que todavía no se dieron.",
  "pagina.charlas-recomendadas-listo.titulo": "Todas las charlas del PGR de este mes ya se dieron.",
  "pagina.charlas-recomendadas.titulo": "Charlas del PGR que conviene dar",
  "pagina.charlas-recomendadas.detalle": "La 2ª va una semana después de la 1ª: así alcanza a los que estaban de descanso.",
  "pagina.charlas-atrasadas.titulo": "Faltaron en meses anteriores",
  "pagina.charlas-atrasadas.detalle": "Si se dan ahora, cuentan para su mes y quedan marcadas con atraso.",
  "pagina.charlas-hojas.titulo": "Hojas para elegir",
  "pagina.charlas-hojas-otra.titulo": "O elija otra sustancia",
  "pagina.charlas-hojas-cual.titulo": "¿De qué sustancia va a hablar?",
  "pagina.charlas-hablados.titulo": "Ya hablados este mes",
  "pagina.charlas-meta-pgr.titulo": "PGR: se elige cuáles",
  "pagina.charlas-meta-pgr.detalle": "Cada charla marcada se da dos veces en el mes, con una semana entre una y otra.",
  "pagina.charlas-meta-libre.titulo": "Libre: no se configura",
  "pagina.charlas-meta-libre.detalle": "Sin meta. El área registra las que haga.",
  "pagina.charlas-mes-pgr.titulo": "Charlas del PGR: a cuántos llegó cada una",
  "pagina.charlas-mes-pgr.detalle": "Una charla queda completa con sus dos difusiones. En el alcance suma cualquiera de MSC, aunque sea de otra área, y cada persona una sola vez aunque haya firmado las dos.",
  "pagina.charlas-mes-otras.titulo": "Las demás charlas del mes",
  "pagina.charlas-mes-programadas.titulo": "Programadas de HSDMS y medio ambiente",
  "pagina.charlas-elegir-area.titulo": "¿De qué área es?",
  "pagina.charlas-elegir-area.detalle": "Se elige una sola vez. Después se puede cambiar arriba.",
  "pagina.charlas-libre-tema.titulo": "¿De qué conversaron?",
  "pagina.charlas-ambiente-otro.titulo": "¿O de otro tema ambiental?",
  "pagina.charlas-ambiente-tema.titulo": "¿De qué tema ambiental hablaron?",
} as const;

export type ClaveDeTexto = keyof typeof ORIGINALES;
type IdEn<L extends string> = ClaveDeTexto extends infer C ? (C extends `${L}.${infer Id}.titulo` ? Id : never) : never;
export type IdDeBurbuja = IdEn<"inicio">;
export type IdDeTarjeta = IdEn<"configuracion">;

/** Los textos cambiados, por clave. Los que no están muestran el original. */
export type TextosCambiados = Partial<Record<ClaveDeTexto, string>>;

export const LARGO_MAXIMO = {
  inicio: { titulo: 34, detalle: 45 },
  charlas: { titulo: 24, detalle: 110 },
  menu: { titulo: 60, detalle: 0 },
  configuracion: { titulo: 60, detalle: 150 },
  pagina: { titulo: 60, detalle: 220 },
} as const;

export type Lugar = keyof typeof LARGO_MAXIMO;

export const LUGARES: { id: Lugar; nombre: string }[] = [
  { id: "inicio", nombre: "Burbujas del inicio" },
  { id: "charlas", nombre: "Tarjetas de Charlas" },
  { id: "menu", nombre: "Menú" },
  { id: "configuracion", nombre: "Configuración" },
  { id: "pagina", nombre: "Títulos de las pantallas" },
];

/** Lo que se edita junto: un título y, si tiene, su explicación. */
export interface Elemento {
  id: string;
  titulo: ClaveDeTexto;
  detalle?: ClaveDeTexto;
}

export const elementosDe = (lugar: Lugar): Elemento[] =>
  (Object.keys(ORIGINALES) as ClaveDeTexto[]).flatMap((clave) => {
    const [suLugar, id, parte] = clave.split(".");
    if (suLugar !== lugar || parte !== "titulo") return [];
    const detalle = `${lugar}.${id}.detalle`;
    return [{ id, titulo: clave, detalle: detalle in ORIGINALES ? (detalle as ClaveDeTexto) : undefined }];
  });

export const largoMaximo = (clave: ClaveDeTexto): number => {
  const [lugar, , parte] = clave.split(".");
  return LARGO_MAXIMO[lugar as Lugar][parte as "titulo" | "detalle"];
};

export const textoDe = (cambiados: TextosCambiados, clave: ClaveDeTexto): string =>
  cambiados[clave] || ORIGINALES[clave];

/** Los elementos de un lugar en los que aparece lo buscado, en el original o en lo que se ve hoy. */
export function buscarElementos(lugar: Lugar, buscado: string, vista: (clave: ClaveDeTexto) => string): Elemento[] {
  const normal = (t: string) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const palabras = normal(buscado).split(/\s+/).filter(Boolean);
  return elementosDe(lugar).filter(({ titulo, detalle }) => {
    const todo = normal([titulo, detalle].flatMap((c) => (c ? [ORIGINALES[c], vista(c)] : [])).join(" "));
    return palabras.every((p) => todo.includes(p));
  });
}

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
