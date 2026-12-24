# Inventario de equipos dinámico (dejar el Excel)

## Contexto

El inventario de equipos se mantiene hoy en un Excel que se importa de vez en cuando. El objetivo es que **el sistema pase a ser la fuente de la verdad**:

- Las herramientas nuevas se cargan desde la pantalla, con sus características.
- Las personas responsables quedan vinculadas al padrón.
- Los formularios de inspección toman del equipo los datos que necesitan sin adivinar.

El Excel queda para la carga inicial y para exportar.

Estado actual del modelo (revisado el 2026-12-03):

- **`equipos`** (`BackendForm/src/modules/equipos/schemas/equipo.schema.ts`):
  - Campos fijos: código, RFID, placa, descripción, marca, modelo, serie, estado y fotos.
  - Vínculos reales al maestro: área, superintendencia, gerencia, ubicación y clasificación.
  - `responsables: string[]`, sin commit todavía.
  - `especificaciones` (Mixed): las características propias de cada tipo.
- **`config_formularios`** (`config-formulario/`): un documento por `tipo_equipo` con sus `campos` (`name`, `label`, `type`, `required`, `options`).
  - Se edita en *Configuración → Inventario equipos → Config formulario* (`app/dashboard/config/inventario-equipos/config-formulario/page.tsx`, 576 líneas, todo en la página).
  - `EquiposService.validarEspecificaciones` solo revisa obligatorios y opciones de las listas.
- **Formularios de herramientas** (`inspection-herra-equipos`):
  - `verification` (Mixed) guarda una **copia** de los datos del equipo con la etiqueta del campo de la plantilla como clave.
  - Además guardan `codigoEquipo` y `rfidEquipo`. No guardan vínculo al equipo.
- **Qué tipos ofrece cada plantilla**: `TEMPLATE_EQUIPMENT_MAP`, fijo en el código (`herra-equipos/domain/models/EquipmentAutofill.ts`).
- **Llenado automático**: `resolveAutofillValue` adivina comparando la etiqueta del campo con nombres de atributos («MARCA», «UBICACION», palabras en común con la clave de la característica).

Datos medidos en la base local (2026-12-03, solo lectura):

| Métrica | Valor |
|---|---|
| Equipos activos | 1.918 en 13 tipos (Arnes 485, ConectorTT 469, Autoretractil 272, Escalera 159, Amoladora 153, ConectorAN 134, EquiposSoldar 77, Retractil 65, Vehiculos 39, TALADRO 24, Bomba 23, Esmeril de banco 9, «Taldro de banco» 9) |
| Tipos con configuración | 12. **EquiposSoldar y TALADRO no tienen**; Cilindros tiene configuración vacía y ningún equipo |
| Características fuera de su configuración | EquiposSoldar `VOLTAJE`/`AMPERIOS` (43 c/u), TALADRO `Voltaje` (23), `amperaje` (11), `Potencia` (10) |
| Campos de configuración | 31; en 18 `name` ≠ `label` |
| Nombres de responsables distintos | 60: **46 coinciden exactamente con una persona del padrón** (223 trabajadores), 0 ambiguos, 14 sin coincidencia exacta (TALLER/taller, Contratista/contratista, GEO AGUAS, VOLTAENERGY, TURNO NOCTURNO, GRUPO DE APOYO ESMI, KBRERA, MOLINOS, AGUSTIN LLANES, OSWALDO DIAZ, JULIO ESPINOZA, MICHAEL CALLISAYA CHOQUE) |
| Plantillas de herramientas | 25 documentos, 24 códigos |
| Inspecciones de herramientas | 2.055: **2** con `codigoEquipo`, **0** con `rfidEquipo` |

Otros módulos dependen de estos nombres y no se pueden romper:

- **Monitoreo**: `TIPO_EQUIPO_BOMBA = 'Bomba'` y `ESPECIFICACION_BOMBA` (claves `Alcance`, `Tag de horas en PI`, `OT modelo`, `Frecuencia (días)`) en `monitoreo-equipos/domain/bomba.ts`.
- **Préstamos SPCC**: `TIPOS_PRESTABLES` en `prestamos-spcc/constantes.ts`.
- **Excel**: las columnas de características van y vuelven **por el texto de la cabecera** (`MigracionService.especificaciones`, `EquiposExcelService.unirClavesEspecificaciones`).

## Principios (valen para todas las etapas)

1. **Clave fija, etiqueta editable.** Lo que se guarda en los datos es una clave que no cambia nunca. Lo que ve la persona es una etiqueta que se puede corregir. Corregir una etiqueta no toca ningún dato.
2. **Ampliar → migrar → quitar** (*expand/contract*). Cada cambio de forma de un dato se hace en tres pasos:
   1. El código nuevo acepta la forma vieja y la nueva.
   2. Un script migra. Por defecto solo muestra lo que haría (`--apply` para escribir), exige respaldo previo, es idempotente y se puede apuntar a producción con `MONGODB_URI`.
   3. Recién después se quita la forma vieja.

   Es el patrón de `scripts/migrar-responsables-lista.cjs`.
3. **Vínculo más copia del nombre.** Lo que viene de otra colección se guarda con su `_id`, para no perder a la persona o el tipo, y con el nombre del momento, para mostrarlo rápido y conservar la historia.
4. **La inspección es un registro histórico.** Guarda una copia de lo que vio el inspector (`verification`), que no cambia si mañana se edita el equipo. A esa copia se le **suma** el vínculo al equipo, no se la reemplaza.
5. **Nada se borra:** baja lógica (`bajaLogica`) en tipos, características y equipos.
6. **Cada etapa deja el sistema funcionando** con la base sin migrar. El orden es: código, simulación, aplicación y verificación.

## Estado (2026-12-03): implementado

Las cinco etapas se hicieron juntas, a pedido del usuario («no por partes sino de manera completa»), y los scripts se corrieron en la base **local**:

| Script | Resultado local |
|---|---|
| `completar-tipos-equipo.cjs` | 12 tipos completados; 2 nuevos (EquiposSoldar «Equipos de soldar», TALADRO «Taladro») con las claves que ya usaban sus datos |
| `renombrar-tipo-equipo.cjs --de "Taldro de banco" --a "Taladro de banco"` | 9 equipos; el nombre viejo quedó como alias |
| `migrar-responsables-padron.cjs` | 144 equipos; 129 personas vinculadas al padrón, 24 nombres como texto (talleres, contratistas, grupos y 4 nombres sin coincidencia única) |
| `vincular-plantillas-equipos.cjs` | 8 plantillas con `tiposEquipo` y `datoEquipo` propuestos con la heurística de siempre |
| `vincular-inspecciones-equipos.cjs` | 114 inspecciones vinculadas; el resto tiene códigos viejos («#9») o el código dentro de las secciones (SPCC) |

Respaldo previo: `BackendForm/respaldos/2026-12-03_183726/`.

## Decisiones (con el usuario, 2026-12-03)

| # | Pregunta | Recomendación |
|---|---|---|
| D1 | `responsables` todavía no está en producción. ¿Hacemos la etapa 3 **antes** de subirlo? | **Sí**: se sube ya en su forma final (lista vinculada). El usuario migra los datos con los JSON de la base local; `migrar-responsables-padron.cjs` queda para correrlo contra producción si se prefiere |
| D2 | Tipos con nombre mal escrito («Taldro de banco»): ¿cambiar la clave o solo el nombre visible? | **Corregir la clave** («Taladro de banco») con `renombrar-tipo-equipo.cjs`, que la cambia en todas las colecciones y deja el nombre viejo como alias para que un Excel viejo no vuelva a crear el tipo |
| D3 | (Lo recomendado) El importador encuentra un tipo o una columna que no está en el catálogo. ¿Qué hace? | **Lo registra solo y lo avisa** en el resultado (tipo nuevo con sus columnas como características de texto). Rechazarlo haría que la carga inicial falle por cualquier columna nueva |
| D4 | ¿Se puede quitar una característica? | **Se marca obsoleta**: deja de pedirse en el formulario, los datos quedan y se ven en «Ver datos técnicos» como obsoletos |
| D5 | Después de la puesta en marcha, ¿la importación del Excel sigue disponible? | **Sí, pero con vista previa obligatoria** (qué crea, qué actualiza, qué pisa) y respaldo antes de aplicar (etapa 5) |

---

## Etapa 0: cerrar lo pendiente (antes de empezar)

- Commit de los cambios actuales de responsables (BackendForm y FormNext), sin subirlos a producción si se acepta D1.
- Dar de baja «Generación» 3368 en el maestro de producción (ya anotado).

---

## Etapa 1: catálogo de tipos de equipo

**Objetivo:** que el tipo deje de ser texto libre. Solo se puede elegir un tipo que exista en el catálogo, y cada tipo tiene una clave fija y un nombre visible.

**Decisión de modelo:** `config_formularios` ya es un catálogo (un documento por tipo, con `tipo_equipo` único). No se crea otra colección: se le agregan campos y pasa a ser «Tipos de equipo». `tipo_equipo` sigue siendo la clave en los equipos, así que Bomba, Préstamos SPCC y el mapa de plantillas no cambian.

### Backend

- `config-formulario/schemas/config-formulario.schema.ts`:
  - `nombre` (visible; si falta, se usa `tipo_equipo`);
  - `descripcion?`;
  - `version` (sube con cada cambio de campos).
  - `tipo_equipo` queda **inmutable** (el `update` rechaza cambiarlo).
- `config-formulario/dto/create-config-formulario.dto.ts`: validar `nombre` y `campos`.
- `config-formulario.service.ts`:
  - `findAll` ordenado por `nombre`;
  - `asegurarTipo(tipo, columnas)` para el importador (D3);
  - nada se borra, solo baja lógica.
- `equipos/equipos.service.ts`:
  - `create` y `update` rechazan un `tipo_equipo` que no está en el catálogo o está dado de baja (400 con mensaje claro).
  - **Hoy, si no hay configuración, se acepta sin validar: eso se elimina.**
- `equipos/migracion.service.ts`: un tipo desconocido se registra con `asegurarTipo` y se avisa en `detalles`.
- `equipos/equipos-excel.service.ts`: la hoja se llama con el `nombre` visible. El importador acepta como nombre de hoja tanto el `nombre` como la clave.
- **Script `scripts/completar-tipos-equipo.cjs`** (simulación por defecto, `--apply`):
  - crea la configuración de EquiposSoldar (`VOLTAJE`, `AMPERIOS`) y de TALADRO (`Voltaje`, `amperaje`, `Potencia`) con las claves que ya usan sus datos;
  - pone `nombre` a todos los tipos («Taladro de banco» para `Taldro de banco», «Equipos de soldar» para `EquiposSoldar`…, a revisar contigo);
  - informa los tipos que hay en `equipos` sin configuración.
- Pruebas: `config-formulario.service.spec.ts` (clave inmutable, catálogo ordenado, `asegurarTipo` idempotente) y `equipos.service.spec.ts` (rechaza un tipo desconocido).

### Frontend

- Se lleva la página de configuración (576 líneas) a la feature con sus capas:
  - `inventario-equipos/presentation/components/TiposEquipoView.tsx` (lista) y `DialogoTipoEquipo.tsx` (alta y edición);
  - `application/hooks/useTiposEquipo.ts`;
  - `infrastructure/adapters/tiposEquipoAdapter.ts`.
  - La página queda como un envoltorio.
- `SeccionQueEquipo.tsx`: el tipo se elige **solo del catálogo** (Select con `nombre`, valor `tipo_equipo`), sin texto libre.
- `domain/formularioEquipo.ts`: `tiposDeEquipo` sale del catálogo y no de los equipos cargados.
- Tabla y filtros muestran el `nombre`.
- Pruebas en `domain/*.test.mjs`.

### Producción

Respaldo de `config_formularios` y `equipos`. Después se sube el código, se simula `completar-tipos-equipo.cjs` y se aplica.

---

## Etapa 2: características con clave fija y validación

**Objetivo:** corregir una etiqueta nunca más hace perder datos, los números se validan y lo que se quita queda como obsoleto.

`CampoFormulario` ya tiene `name` (clave) y `label` (etiqueta). Lo que falta es que la clave no se pueda cambiar y que las nuevas no salgan del texto.

### Backend

- `CampoFormulario` suma:
  - `obsoleto` (default `false`);
  - `orden`;
  - `ayuda?`;
  - `unidad?` («V», «A», «pulg»);
  - `min?`/`max?` para números.
  - `type` acepta `text | number | select | boolean | date`.
- `config-formulario.service.ts → update`:
  - **una clave existente no se puede renombrar ni borrar**: si falta en lo enviado, se marca `obsoleto`;
  - una clave nueva se genera desde la etiqueta (`diametro_disco`) si no viene, y no puede repetir otra del mismo tipo;
  - sube `version`.
- `equipos.service.ts → validarEspecificaciones` (se lleva a `equipos/domain/especificaciones.ts`, puro y probado):
  - `number`: convierte «3,5» → 3.5 y rechaza texto;
  - `boolean`, `date` y `select` validados;
  - obligatorios **solo los no obsoletos**;
  - una clave que no está en el tipo se rechaza al guardar desde la pantalla.
- `migracion.service.ts`:
  - la cabecera del Excel se empareja con la clave **o** con la etiqueta (normalizadas);
  - una columna nueva se registra como característica de texto (D3);
  - los números se convierten como en la pantalla.
- `equipos-excel.service.ts`: la cabecera usa la **etiqueta** y las columnas siguen el `orden`. El importador la reconoce por la etiqueta, así que el archivo va y vuelve.
- **No se migran datos**: las claves actuales se conservan tal cual. Solo se ordenan las configuraciones (`orden`) con un script de simulación y `--apply`.
- Bomba: `ESPECIFICACION_BOMBA` sigue funcionando porque sus claves no cambian. Una prueba lo deja fijo.
- Pruebas: `especificaciones.spec.ts`, `config-formulario.service.spec.ts` (renombrar o borrar marca obsoleto) y `migracion.service.spec.ts` (cabecera por etiqueta).

### Frontend

- `DialogoTipoEquipo`: la clave se ve pero no se edita después de crearla. «Quitar» pasa a «Marcar obsoleta» y se puede reactivar. Se agregan tipo, unidad, mín./máx., ayuda y orden por arrastre (como en los constructores).
- Formulario del equipo (`SeccionMasDatos`/`DialogoEspecificaciones`): genera los campos según el tipo, con validación de número, lista, sí/no y fecha (RHF `rules`, patrón 6). No muestra los obsoletos al cargar, pero sí en «Ver datos técnicos», marcados.
- `domain/especificaciones.ts` (frontend): la misma regla de conversión y validación que el backend, con pruebas.

---

## Etapa 3: responsables vinculados al padrón

**Objetivo:** cada responsable apunta a una persona del padrón cuando lo es. Lo que no es una persona (talleres, contratistas, grupos) queda como texto.

### Modelo

```ts
// equipos.responsables
{ trabajador_id?: ObjectId /* ref Trabajador */, nombre: string }[]
```

`nombre` es la copia del momento. Si hay `trabajador_id`, la pantalla muestra el nombre actual del padrón y avisa si la persona fue dada de baja.

### Backend

- `trabajadores`: endpoint liviano `GET /trabajadores/opciones` → `{ _id, nomina, puesto, area }[]`, solo activos, con los mismos roles que `nombres/all`.
- `equipos/domain/responsables.ts`:
  - `limpiarResponsables` trabaja con objetos y quita repetidos por `trabajador_id` o, si no hay, por el nombre normalizado;
  - `unirResponsables` y `separarResponsables` siguen igual para el Excel.
- `equipos/dto`: `ResponsableDto { trabajador_id?: IsMongoId; nombre: string }`.
- `equipos.service.ts`: verifica que cada `trabajador_id` exista y completa `nombre` desde el padrón.
- `migracion.service.ts`: cada nombre de la celda se resuelve con la misma búsqueda de `ResolucionOrganizacionalService.buscarTrabajador`. Con una sola coincidencia guarda el `trabajador_id`; si no hay o es ambigua, lo deja como texto y lo avisa en `detalles`.
- **Script `scripts/migrar-responsables-padron.cjs`**, que reemplaza a `migrar-responsables-lista.cjs` si se acepta D1:
  - lee el `responsable` (texto, producción) o los `responsables` (lista de texto, base local);
  - escribe la lista de objetos;
  - informa los vinculados, los que quedaron como texto y los ambiguos.
  - En la base local: 46 de 60 nombres se vinculan solos.
  - Si se acepta D1, `migrar-responsables-lista.cjs` se elimina sin haberse corrido nunca en producción.
- Opcional: al sincronizar con el IAM, actualizar el `nombre` copiado de los equipos de quien cambió de nombre.
- Pruebas: `responsables.spec.ts`, `migracion.service.spec.ts` (vincula, ambiguo como texto) y el script con una base de prueba.

### Frontend

- `CampoVarios`, o un `CampoResponsables` propio:
  - opciones del padrón con nombre, puesto y área;
  - texto libre permitido;
  - chip con un ícono distinto para el texto libre;
  - aviso si la persona fue dada de baja.
  - Se mantiene `comoOpciones`: lo escrito que coincide con alguien del padrón se vincula.
- `CatalogosInventario.personas` pasa a `{ _id, nombre, puesto, area }[]`.
- El filtro por responsable compara por `trabajador_id` cuando lo hay. La tabla sigue mostrando «A / B».

---

## Etapa 4: conexión con los formularios

**Objetivo:**

- La plantilla dice qué tipos de equipo ofrece y de qué dato del equipo sale cada campo.
- La inspección guarda el vínculo al equipo y sigue guardando su copia.

### Backend

- `template-herra-equipos/schemas/template-herra-equipo.schema.ts`:
  - `tiposEquipo: string[]` (claves del catálogo);
  - en `VerificationField`, `datoEquipo?: string`: `codigo | placa | rfid | marca | modelo | marca_modelo | ubicacion | area | superintendencia | gerencia | tipo | responsables | estado | espec:<clave>`.
  - Validación: `espec:<clave>` tiene que existir en alguno de los `tiposEquipo`.
- `inspection-herra-equipos/schemas/...`: `equipo_id?: ObjectId` (ref `Equipo`, índice). El servicio:
  - al crear o editar, si viene `equipo_id`, verifica que existe;
  - **completa `codigoEquipo` y `rfidEquipo` desde el equipo** (hoy los tienen 2 de 2.055).
- `verification` no cambia: sigue siendo la copia.
- **Script `scripts/vincular-plantillas-equipos.cjs`** (simulación y `--apply`):
  - llena `tiposEquipo` desde el `TEMPLATE_EQUIPMENT_MAP` actual;
  - **propone** `datoEquipo` para cada campo usando la heurística de hoy, para que tú lo revises en la simulación antes de aplicar.
- **Script opcional `scripts/vincular-inspecciones-equipos.cjs`**:
  - pone `equipo_id` a las inspecciones viejas cuyo código de `verification` coincide con un solo equipo del tipo de la plantilla;
  - las ambiguas quedan sin vínculo y van al informe.
- Pruebas de servicio y de los scripts.

### Frontend

- Constructor de plantillas de herramientas:
  - en la configuración general, «Tipos de equipo que ofrece» (selección múltiple del catálogo);
  - en cada campo de verificación (`CamposVerificacion.tsx`), «Se llena con el dato del equipo» (lista con los datos fijos y las características de los tipos elegidos).
- `herra-equipos/domain/models/EquipmentAutofill.ts`:
  - `resolveAutofillValue` usa primero `datoEquipo`; si el campo no lo tiene, usa la heurística actual (compatibilidad con plantillas viejas).
  - `TEMPLATE_EQUIPMENT_MAP` queda solo como respaldo y **se elimina** cuando todas las plantillas tengan `tiposEquipo` (paso «quitar»).
  - Pruebas con `node --test`.
- `form-herra-equipos/[code]/page.tsx` y `VerificationsFields.tsx`: filtran los equipos por `template.tiposEquipo` y mandan `equipo_id` junto con `rfidEquipo`.
- **SPCC**: el código va dentro de cada sección (`SpccEquipoSelectors`). Se guarda `equipos_ids: ObjectId[]` en la inspección, uno por elemento elegido. Se revisa aparte dentro de esta etapa.
- Con el vínculo ya se puede hacer la **ficha del equipo** con su historial: inspecciones, préstamos SPCC y monitoreo. Queda propuesta como etapa siguiente, fuera de este plan.

---

## Etapa 5: operar sin Excel

- **Auditoría en `equipos`:** `creadoPor` y `actualizadoPor` (usuario) además de los `timestamps`, y quién lo dio de baja (ya está en `bajaLogica`).
- **Importación con vista previa:**
  - `POST /equipos/migracion?simular=true` devuelve qué crea, qué actualiza y qué campos pisaría por equipo;
  - el botón «Aplicar» exige haberla visto.
  - El respaldo previo lo hace el backend (como `respaldar-colecciones.cjs`, pero desde el servicio) y queda registrado.
- **Exportar** sigue igual: ya usa etiquetas y orden desde la etapa 2.
- Se actualiza `implementation_planExportarInventarioEquipos.md` y el CLAUDE.md (fila `inventario-equipos` en «Estado de módulos»).

---

## Despliegue a producción

Se agrega una sección por etapa a [despliegue_produccion_cambios_bd.md](despliegue_produccion_cambios_bd.md), con el mismo orden de siempre: **respaldo, código nuevo, simulación, aplicar y verificar**. Cada script muestra `Base: …` al empezar y no escribe sin `--apply`. Los cambios en la base de producción los corres tú.

| Etapa | Colecciones que cambian | Script |
|---|---|---|
| 1 | `config_formularios` (nombre, version; 2 tipos nuevos) | `completar-tipos-equipo.cjs` |
| 2 | `config_formularios` (orden, obsoleto) | dentro del mismo script o `ordenar-caracteristicas.cjs` |
| 3 | `equipos.responsable` → `equipos.responsables[{trabajador_id, nombre}]` | `migrar-responsables-padron.cjs` |
| 4 | `templateherraequipos` (tiposEquipo, datoEquipo); `inspections_herra_equipos` (equipo_id, opcional) | `vincular-plantillas-equipos.cjs`, `vincular-inspecciones-equipos.cjs` |
| 5 | `equipos` (creadoPor/actualizadoPor, sin migración: se llenan desde ahí) | — |

## Verificación por etapa

- Backend: `yarn build`, pruebas del módulo (`yarn test <ruta>`) y `yarn -s eslint <archivos tocados>`.
- Frontend: `npx tsc --noEmit`, `yarn lint`, `yarn test` (dominio).
- Pantalla, en local: alta de un tipo nuevo («Tecle» con capacidad y largo de cadena), alta de un equipo de ese tipo, editar la etiqueta de una característica y comprobar que el dato sigue, inspección con llenado automático por `datoEquipo`, y exportar y volver a importar el Excel sin diferencias.
- Scripts: simulación sobre una copia de la base local; aplicar; correr de nuevo y confirmar que no encuentra nada (idempotencia).

## Orden y tamaño estimado

| Etapa | Tamaño | Depende de |
|---|---|---|
| 0 | Chico | — |
| 1 | Mediano | 0 |
| 2 | Mediano | 1 |
| 3 | Mediano | 0 (si D1, antes de subir responsables) |
| 4 | Grande | 1 y 2 (para `espec:<clave>`); 3 para `responsables` |
| 5 | Chico/mediano | 1 a 3 |

La 3 puede ir en paralelo con la 1 y la 2. Si se acepta D1, conviene hacerla **primero**, para subir responsables a producción ya en su forma final.

---

## Anexo (2026-12-05): tecles y control de usos

**Tecles.** Tipo «Tecle» (clave `Tecle`) con: Accionamiento (lista Cadena / Palanca, obligatoria), Capacidad (número, t, obligatoria), Cadena (mm, texto «8X24»), Color, Año de fabricación (número), Carga de prueba (número, kg), Organismo certificador, N° de certificado, Fecha de certificación (fecha), Vencimiento del certificado (fecha). La lista maestra anual del certificador (formato 3.04.P37.F41, una hoja por área) se convierte con `BackendForm/scripts/convertir-lista-maestra-tecles.cjs` al Excel del importador. Decisiones: el código es el TAG; «Señorita» = tecle a palanca; TTM → Contratista TTMB; la hoja Modificaciones queda fuera hasta definir su área; un TAG repetido en equipos distintos lleva sufijo `-1`; sin certificación vigente = `Inoperativo`. La certificación guardada es la **vigente**: la del año siguiente la reemplaza (el historial está en las inspecciones).

**Solo se inspecciona lo operativo.** `sePuedeInspeccionar` (frontend, `DatoEquipo.ts`) filtra el selector y `identidadDelEquipo({ exigirOperativo })` (backend) rechaza crear la inspección. Sin estado cuenta como operativo, como en todo el inventario.

**Control de usos (opción B).** La regla «cada N inspecciones de esta plantilla, el equipo exige la siguiente» vive en la plantilla (`controlDeUsos: { activo, usos, plantillaSiguiente }`) y se edita en el constructor (tarjeta «Control de usos»). Reemplaza la configuración fija de F24/F25 en `TemplateConfigService` y el aviso que pedía el TAG a mano.
- Backend: `template-herra-equipos/domain/control-de-usos.ts` (regla y validación) y `equipment-tracking/domain/decision-de-usos.ts` (qué plantilla toca). `GET /equipment-tracking/control-de-usos?codigo&templateCode`.
- La cuenta va por el código del equipo normalizado (sin espacios, mayúsculas) y suma cuando la inspección queda terminada (completada sin aprobación, o aprobada). Completar la plantilla siguiente pone la cuenta en cero, también al aprobarla.
- Frontend: al elegir el equipo en el selector se ve «X de N usos»; si le toca la otra plantilla, el botón lleva a ella con el equipo ya elegido.
- Pendiente (no decidido): límite por tiempo además de por usos, y pasar el equipo a Inoperativo cuando una inspección lo declara no apto.
