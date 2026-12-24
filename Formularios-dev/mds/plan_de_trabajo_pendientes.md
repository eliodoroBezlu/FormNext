# Plan de trabajo: pendientes de forms

**Estado:** lluvia de ideas (borrador vivo), iniciado el 2026-12-18.
**Dos versiones:** esta, técnica, es para el equipo. Para presentar a jefatura está
`resumen_para_presentar.md`, sin términos técnicos. Si se cambia algo aquí que afecte a jefatura,
hay que actualizar también esa.
**Cómo se usa:** se revisa por partes, se corrige y se completa. Cuando una sección esté de
acuerdo, se le pone prioridad y orden, y recién ahí pasa a ser plan.

Marcas: `[ ]` pendiente · `[x]` hecho · **(¿?)** hay que decidir o confirmar · **(usuario)** lo
hace usted · **(diseño)** necesita diseño antes de programarse.

---

## 1. Hecho, pero todavía no está en producción

- [ ] **Commits.** Nada de lo hecho desde inicios de diciembre tiene commit:
  - tecles y control de usos;
  - extintores por mes;
  - carpeta virtual (quién la hizo, «ver» en solo lectura);
  - estados del equipo, paradas de planta, frecuencias y cobertura.
- [ ] Desplegar con sus scripts, en el orden de `despliegue_produccion_cambios_bd.md`:
  - [ ] Inventario dinámico.
  - [ ] Tecles y control de usos (`configurar-control-de-usos.cjs` justo después del backend).
  - [ ] Estados, paradas de planta y frecuencias (`configurar-frecuencias.cjs`).
- [ ] **(¿?)** Confirmar si en producción ya se corrió la migración de ubicaciones jerárquicas.
- [ ] **(usuario)** Tareas manuales abiertas:
  - [ ] Permisos del usuario de Mongo para la auditoría (`decisions/auditoria-global-interceptor`).
  - [ ] Cambio forzado de clave de las 53 cuentas del padrón (`forzar-cambio-clave.cjs`).
  - [ ] Ubicaciones, fase 2: reorganizar el árbol y fusionar casi-duplicados desde la pantalla.

## 2. Cobertura, control inteligente y gráficos: programado (2026-12-24), falta desplegar

Las charlas (`implementation_planCharlas.md`) también quedaron programadas. Todo revisado en pantalla en local, como técnico y como administrador.

Lienzo: «Diseño: cobertura, control inteligente y gráficos de herramientas» (pantallas A–H).

- [x] A · Mis inspecciones:
  - 5 contadores (Total, Herramientas y Equipos, Sistemas de Emergencia, IRO, ISOP), que cambian con la carpeta y los filtros;
  - tarjeta «Inspecciones del mes de …»;
  - lista «Herramientas atrasadas en inspección», sin «No se esperan».
- [x] B · Pregunta «Frecuencia de inspección», una sola vez por herramienta.
- [x] C · Formulario: frecuencia visible; preguntas críticas (= «Obligatorio») con fondo rojo y observación obligatoria; todas las preguntas se responden.
- [x] D · Control inteligente al terminar:
  - No / Malo / Mal / Mantenimiento en una crítica → el equipo pasa a **Inoperativo**;
  - en el SPCC, se decide por elemento.
- [x] E · Configuración › Paradas de planta: botón que activa la pregunta de frecuencia, con el avance de la clasificación.
- [x] F · Aviso al supervisor cuando un equipo queda inoperativo.
- [x] G · Historial de una herramienta (línea de tiempo, PDF de cada inspección, Excel).
- [x] H · Gráficos de herramientas:
  - 6 filtros y 9 bloques;
  - PDF del formulario si se elige una sola inspección, historial en Excel.
- Con este diseño se resuelven también:
  - la exigencia mensual del SPCC (sale de la frecuencia de cada formulario);
  - la vinculación de las inspecciones sin equipo reconocido.

## 3. Flujo de una herramienta que queda inoperativa **(diseño)**

Todavía no está definido. Propuesta para discutir:

```
Inspección: una crítica no cumple → Inoperativo → aviso al supervisor (F)
  → plan de acción (reparación) → revisión → Operativo
  → si no tiene arreglo: De Baja → reposición de la herramienta
```

- [ ] **(¿?)** ¿Quién revisa y con qué deja la herramienta en Operativo: una nueva inspección o una revisión con firma?
- [ ] **(¿?)** ¿El aviso del punto F abre un plan de acción automáticamente, como pasa al terminar un IRO?
- [ ] **(¿?)** Reposición de una herramienta dada de baja: quién la pide, quién la aprueba y si el código se hereda.

## 4. PGR (revisión del código, 2026-12-18)

**Cómo funciona hoy:**
1. Matrices de riesgo aprobadas de la superintendencia.
2. **Consolidación:** propone actividades, marcando cuáles son nuevas, cuáles acumulan y cuáles suben de nivel.
3. **Configuración:** encabezado, actividades, programación mensual, responsables o grupos, recursos.
4. **Aprobación** por actividad, a cargo del superintendente.
5. **Seguimiento mensual:** ejecutado contra programado, evidencias y semáforo.
6. **Indicadores.**

Además tiene importación desde Excel, descarga en Excel y catálogos (unidades, entregables, grupos).

La estructura ya tiene sus 4 capas (dominio, adaptador, hooks, pantallas), no hay ningún `any` y el backend tiene pruebas.

**Permisos y reglas (los más importantes):**
- [ ] `POST /pgr`, `PUT /pgr/:id`, `PATCH /pgr/:id/seguimiento/...` y `GET /pgr` no piden rol (`pgr.controller.ts`). Como `RolesGuard` deja pasar lo que no declara roles, **cualquier usuario con sesión** puede crear o editar un PGR y anotar el seguimiento.
- [ ] `update` no revisa el estado. No encontré nada que impida editar un PGR ya aprobado **(¿?)**: confirmar la regla. ¿Se edita con una nueva revisión, como las plantillas?
- [ ] El seguimiento no verifica que quien lo anota sea el responsable de la actividad (o del grupo).
- [ ] `findAll` devuelve todos los PGR, sin filtrar por la superintendencia o el área de quien mira.

**Lo que falta:**
- [ ] **Vigencia de tareas (pedido 2026-12-18).** Algunas tareas, una vez hechas en una gestión, quedan vigentes 1 o 2 años: no se vuelven a programar hasta que vencen. Es solo para tareas específicas, como capacitaciones o certificaciones. **(¿?)** Falta definir:
  - dónde se declara: en el catálogo de entregables, o en cada actividad;
  - con qué evidencia se da por hecha;
  - qué pasa al vencer: la consolidación la propone de nuevo y se avisa al responsable;
  - si vale por actividad o por persona (una capacitación vence para cada trabajador).
- [ ] Avisos de actividades atrasadas, al responsable y al superintendente. Hoy el semáforo solo se ve al entrar.
- [ ] El PGR en PDF; hoy solo se descarga en Excel **(¿?)**.
- [ ] **(¿?)** Relación con los planes de acción: ¿una actividad atrasada o un hallazgo del seguimiento genera un plan?

**Calidad del código (reglas del `CLAUDE.md`):**
- [ ] Dos pantallas importan tipos directo de `lib/actions` (`PgrConfiguracionView.tsx`, `PgrEncabezadoFields.tsx`, los tipos de área y superintendencia). Hay que pasarlos por el dominio o el adaptador.
- [ ] Archivos de más de 300 líneas que conviene dividir:
  - backend: `pgr.service.ts` (482), `pgr-consolidacion.service.ts` (443), `pgr-excel.service.ts` (345), `pgr-import.service.ts` (340);
  - frontend: `usePgrConfiguracion.ts` (399), `ActividadFormFields.tsx` (375), `PgrDetailView.tsx` (342), `pgrAdapter.ts` (309), `ActividadSeguimientoRow.tsx` (306).
- [ ] Sin pruebas del dominio en el frontend (`pgrHelpers.ts`, `pgrConfiguracionSchema.ts`).

## 5. Matriz de riesgos (revisión del código, 2026-12-18)

**Cómo funciona hoy:**
1. Se crea a mano (área, año, versión) o se importa desde Excel, con análisis previo y aviso de discrepancias.
2. Se editan actividades y riesgos con el motor IPER del backend, con vista previa del nivel.
3. Se envía a revisión.
4. El superintendente la aprueba o la devuelve.
5. Al aprobarla, la versión anterior queda **SUPERADA** y la matriz alimenta al PGR.

El motor de la metodología está en funciones puras con pruebas contra una matriz real (Chancado).

**Lo que falta:**
- [ ] **Exportar la matriz** en el formato oficial 1.02.P06.F01 (Excel o PDF). No hay ruta ni botón de exportación.
- [ ] **Nueva versión a partir de la aprobada.** Hoy solo sale volviendo a **importar un Excel** (`nuevaVersion` en la importación). No se puede «copiar la v1 y corregir» en pantalla **(¿?)**.
- [ ] **Eliminar o archivar una matriz** creada por error o en borrador: solo se pueden borrar actividades y riesgos **(¿?)**.
- [ ] **(¿?)** Historial: comparar qué cambió entre la versión aprobada y la nueva.

**Calidad del código:**
- [ ] Archivos de más de 300 líneas:
  - backend: `matriz-riesgos.service.ts` (756), `matriz-riesgos-import.service.ts` (533), `matriz-riesgos-edicion.service.ts` (524), `matriz-riesgos.controller.ts` (330);
  - frontend: `matrizRiesgosAdapter.ts` (464), `MatrizDetailView.tsx` (431), `RiesgoFormDialog.tsx` (392), `IProps.ts` (391), `ImportarMatrizView.tsx` (318).
- [ ] Sin pruebas del dominio en el frontend (`matrizHelpers.ts`).

## 6. Inventario y calidad de datos

- [ ] Inspecciones sin equipo reconocido y códigos mal escritos («ZE-AM-T6-025», «Trabajos», «Ii»). Se resuelve con el diseño (sección 2) y con que el inspector elija el equipo.
- [ ] 655 inspecciones sin el campo `area`, tomado de la cabecera.
- [ ] Área «Generacion» duplicada en el maestro (`concepts/inventario-equipos-import`).
- [ ] 0 fotos en el inventario de SPCC.
- [ ] Datos para revisar:
  - extintores de Flotación dados de baja;
  - variantes del nombre de área («Electrico »);
  - formulario de emergencia de Molienda duplicado;
  - tecles de TTM sin código;
  - la hoja «Modificaciones» de la lista de tecles.
- [ ] **(¿?)** Crítica a los formularios: preguntas escritas al revés (por ejemplo, «Con deformaciones…»), donde el «Sí» es lo malo.
- [ ] **(¿?)** «La matriz de los inventarios»: ¿se refería a algo más que la matriz de riesgos y el inventario de equipos?

## 7. Otros módulos

- [ ] **Monitoreo de bombas** (en pausa): Confiabilidad tiene que completar la planilla y responder las preguntas 1–6 y 8–10. Falta además la pantalla para editar las listas, el registro de intervenciones y la v2 (ultrasonido).
- [ ] **reports, settings y user:** solo tienen la capa de pantallas. Las páginas de reportes llaman a las acciones directamente.
- [ ] Control de usos de los tecles: límite por tiempo (además de por cantidad) **(¿?)**.

## 8. Seguridad

- [ ] Hallazgos sin resolver de la auditoría de seguridad (iam-core, iam-portal, BackendForm, FormNext): ver `concepts/auditoria-seguridad-suite`.
- [ ] Las firmas viejas de inspecciones e IRO/ISOP son texto suelto, sin verificación.
- [ ] Permisos del PGR (sección 4).

## 9. IAM y Sync

Está a cargo de la subsesión IAM, con Antigravity implementando
(`iam-platform: decisions/subsesion-iam-y-orquestacion-antigravity`). Aquí solo se anota lo que forms le pida.

---

## Preguntas abiertas

1. Sección 3: ¿cómo vuelve una herramienta a Operativo, y cómo es la reposición?
2. PGR: ¿se puede editar uno aprobado? ¿Quién anota el seguimiento? ¿Hacen falta avisos de atraso y PDF? ¿Qué tareas tienen vigencia de 1 o 2 años, y cómo se demuestran?
3. Matriz: ¿exportar en el formato oficial? ¿Crear una nueva versión copiando la anterior? ¿Eliminar o archivar?
4. «La matriz de los inventarios»: ¿qué abarca?
