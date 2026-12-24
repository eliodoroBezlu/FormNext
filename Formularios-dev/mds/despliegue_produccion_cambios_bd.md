# Despliegue a producción: cambios de base de datos

> **Para subir lo pendiente, seguir [guia_subir_cambios.md](guia_subir_cambios.md)**, que ordena todo en un solo recorrido. Aquí está el detalle de cada cambio.

Qué hay que hacer en la base de **producción** al subir el código de estos planes:

- [implementation_planConstructoresFormularios.md](implementation_planConstructoresFormularios.md): versionado de plantillas (borrador / vigente / obsoleta).
- [implementation_planUbicacionesJerarquicas.md](implementation_planUbicacionesJerarquicas.md): árbol de ubicaciones.

El resto de lo hecho en esas sesiones no toca datos: rendimiento de los constructores, arrastre de preguntas, exportar inventario a Excel y aprobación de inspecciones.

## Qué cambia en la base

| Colección | Cambio en los documentos | Índices |
|---|---|---|
| `templates` (IRO/ISOP) | Se agregan `numeroRevision` y `estadoRevision` (+ fechas). Todas quedan **vigentes** | Se **borra** `code_1` **único**. Se crean `code_1_numeroRevision_1` (único) y `code_vigente_unica` (único parcial) |
| `templateherraequipos` | Igual. Si un código tiene varios documentos, el de número más alto queda vigente y el resto **obsoletas** (en local: F19 Rev 4) | Se crean `code_1_numeroRevision_1` y `code_vigente_unica` |
| `ubicacions` | Se agregan `padre`, `ancestros`, `ruta`, `nivel` y `nombreNormalizado`. Todas quedan como ubicación principal | Se **borra** `nombre_1` **único**. Se crean `padre_1_nombreNormalizado_1` (único) y `ancestros_1` |

**No se tocan** `instances`, `inspections_herra_equipos` ni `equipos`: siguen apuntando por `_id`, que no cambia. Los scripts cuentan esas referencias antes y después, y avisan si difieren.

## Orden (importante)

**1. Respaldo → 2. Subir backend y frontend nuevos → 3. Simulación → 4. Aplicar → 5. Verificar.**

Por qué el código va **antes** que la migración: el backend viejo declara `code` único en `templates` y `nombre` único en `ubicacions`. Si se reinicia después de migrar, Mongoose vuelve a crear esos índices únicos y bloquea "Nueva revisión" y las ubicaciones con el mismo nombre en distintas ramas. El código nuevo funciona igual con la base todavía sin migrar: una plantilla sin estado cuenta como vigente.

Al arrancar, el backend nuevo **crea solo** los índices nuevos. Si alguno no se puede crear todavía (por ejemplo, porque dos plantillas de herramientas comparten código), lo deja en el log y sigue funcionando. La migración los crea después.

## Comandos

Desde `BackendForm/BackendForm`, en PowerShell. Los scripts toman la base de la variable `MONGODB_URI` si está definida; si no, del `.env`. **Cada script muestra `Base: ...` al empezar: confirmar que es la de producción antes de seguir.**

```powershell
$env:MONGODB_URI = "<cadena de conexión de producción>"
```

1. Respaldo (solo lee; guarda en `respaldos/<fecha-hora>/`):
   ```powershell
   node scripts/respaldar-colecciones.cjs templates templateherraequipos ubicacions
   ```
2. Subir el backend y el frontend nuevos.
3. Simulación (no escribe):
   ```powershell
   node scripts/migrar-versionado-plantillas.cjs
   node scripts/migrar-ubicaciones-jerarquia.cjs
   ```
   Revisar la salida. Los datos de producción pueden diferir de los locales:
   - códigos de plantilla repetidos (quién queda vigente y quién obsoleta);
   - `ABORTA` por colisiones: dos plantillas con el mismo número de revisión, o dos ubicaciones con el mismo nombre normalizado. Hay que resolverlas a mano antes de seguir.
4. Aplicar:
   ```powershell
   node scripts/migrar-versionado-plantillas.cjs --apply
   node scripts/migrar-ubicaciones-jerarquia.cjs --apply
   ```
5. Verificar en la salida:
   - plantillas: `Sin estado: 0` y `Códigos con más de una vigente: 0` en las dos colecciones;
   - ubicaciones: `Equipos por ubicación idénticos`;
   - si aparece `ALERTA`, parar y revisar contra el respaldo.

   Después, en la aplicación: la tarjeta de una plantilla muestra «Vigente», "Nueva revisión" crea el borrador con el número siguiente, y la pantalla de ubicaciones muestra el árbol.

Al terminar, borrar la variable para no apuntar a producción por accidente:
```powershell
Remove-Item Env:MONGODB_URI
```

## Alternativa usada (2026-09-30): subir los JSON ya migrados

Producción no se migró con los scripts. El usuario exportó las colecciones desde Compass, se migraron en una base local de copia (`produccion_copia`) con los mismos scripts y se exportaron de nuevo.

- Archivos (en el Escritorio del usuario): `test.templates.30092026.migrado.json` (9), `test.templateherraequipos30092026.migrado.json` (17), `test.ubicacions30092026.migrado.json` (1). Los originales quedan como respaldo.
- Verificado documento por documento contra el original: lo único que cambia son los campos nuevos.
- Resultado: todas las plantillas vigentes, salvo F19 Rev 4 «Arnés y conectores», que queda **obsoleta**. El usuario confirmó que la SPCC (Rev 5) la reemplazó. La ubicación «nueva» queda como raíz.

Para subirlos, con el backend nuevo ya desplegado: en Compass, por cada colección, **Drop collection**, crearla de nuevo con el mismo nombre, **Import JSON**, y después reiniciar el backend para que cree los índices nuevos. Borrar la colección elimina también los índices únicos viejos (`code_1` y `nombre_1`), así que no hay que borrarlos a mano.

## Volver atrás

```powershell
node scripts/respaldar-colecciones.cjs --restaurar respaldos/<carpeta>/templates.json
```

Se repite por cada colección. La restauración deja los documentos como estaban, pero **no recrea los índices borrados** (`code_1` y `nombre_1` únicos). Solo hay que recrearlos si también se vuelve al código viejo.

## Estado

- Local: migraciones **sin aplicar** (al 2026-09-30).
- Producción: ✅ **migrada el 2026-09-30** por la vía de los JSON (ver «Alternativa usada»). El usuario confirmó la subida de los tres `.migrado.json`. La base local de copia `produccion_copia` se borró.

---

# Inventario dinámico (2026-12-03)

Plan: [implementation_planInventarioDinamico.md](implementation_planInventarioDinamico.md). Catálogo de tipos de equipo con nombre y alias, características con clave fija y obsoletas, responsables vinculados al padrón, plantillas que dicen qué tipos ofrecen y de qué dato del equipo se llena cada campo, y `equipo_id` en las inspecciones.

## Qué cambia en la base

| Colección | Cambio | Script (desde `BackendForm/BackendForm`) |
|---|---|---|
| `config_formularios` | `nombre`, `alias`, `version`; en cada característica `obsoleto` y `orden`. Se crean EquiposSoldar y TALADRO. Las claves de `especificaciones` que los equipos usan y su tipo no declaraba se agregan como características | `completar-tipos-equipo.cjs` |
| todas las que guardan el tipo | «Taldro de banco» → «Taladro de banco» (equipos, plantillas, monitoreo, préstamos) | `renombrar-tipo-equipo.cjs --de "Taldro de banco" --a "Taladro de banco"` |
| `equipos` | `responsable` (texto) → `responsables: [{ trabajador_id?, nombre }]` | `migrar-responsables-padron.cjs` |
| `templateherraequipos` | `tiposEquipo` y `verificationFields[].datoEquipo` | `vincular-plantillas-equipos.cjs` |
| `inspections_herra_equipos` | `equipo_id` en las que se puede saber con certeza (opcional) | `vincular-inspecciones-equipos.cjs` |

Índices nuevos (los crea el backend al arrancar): `equipos.responsables.trabajador_id`, `inspections_herra_equipos.equipo_id` y `.equipos_ids`. No se borra ninguno.

## Orden

**1. Respaldo → 2. Subir backend y frontend → 3. Scripts en este orden, cada uno simulando y después con `--apply` → 4. Verificar.**

El código va antes porque el backend nuevo lee `responsables` como lista y exige que el tipo de un equipo esté en el catálogo. Entre el paso 2 y el 3, crear o editar un equipo de EquiposSoldar o TALADRO da error (todavía no tienen tipo): conviene correr los scripts enseguida.

```powershell
node scripts/respaldar-colecciones.cjs config_formularios equipos templateherraequipos inspections_herra_equipos plantillas_monitoreo reportes_monitoreo prestamos_spcc solicitudes_prestamo
node scripts/completar-tipos-equipo.cjs
node scripts/renombrar-tipo-equipo.cjs --de "Taldro de banco" --a "Taladro de banco"
node scripts/migrar-responsables-padron.cjs
node scripts/vincular-plantillas-equipos.cjs
node scripts/vincular-inspecciones-equipos.cjs
```

Cada uno sin `--apply` muestra lo que haría; con `--apply` lo hace. Una segunda corrida no debe encontrar nada (son idempotentes). `vincular-plantillas-equipos.cjs` muestra campo por campo de qué dato se llenará: revisarlo antes de aplicar (se corrige después en el constructor).

## Vía de los JSON (como en 2026-09-30)

1. Exportar desde Compass las colecciones de la tabla y además `trabajadors` (el padrón: `migrar-responsables-padron.cjs` lo lee para vincular).
2. Importarlas en una base local de copia (`produccion_copia`).
3. Correr los scripts del paso 3 contra esa copia:
   ```powershell
   $env:MONGODB_URI="mongodb://<usuario>:<clave>@localhost:27017/produccion_copia?authSource=admin"
   ```
4. Exportar las colecciones que cambiaron (`config_formularios`, `equipos`, `templateherraequipos`, `inspections_herra_equipos` y, si el renombre tocó algo, las de monitoreo y préstamos) y subirlas con el backend nuevo ya desplegado: en Compass, **Drop collection**, crearla con el mismo nombre e **Import JSON**; después reiniciar el backend para que cree los índices.

No subir los JSON de la base local de desarrollo: sus equipos vienen del Excel de prueba y pisarían lo que producción tenga distinto.

## Verificar

- En la salida de los scripts: `Quedan con la forma vieja: 0` (responsables) y `Quedan con la clave vieja: 0` en todas las colecciones (renombre).
- En la aplicación: *Configuración › Inventario equipos › Tipos de equipo* muestra los tipos con su nombre y características; al editar un equipo, «Responsables» muestra las personas con el ícono del padrón; una inspección de amoladora llena marca/modelo y ubicación al elegir el equipo.

## Volver atrás

```powershell
node scripts/respaldar-colecciones.cjs --restaurar respaldos/<carpeta>/equipos.json
```

Por cada colección. Con el código viejo, además, los equipos migrados no muestran responsables (el código viejo lee `responsable`): restaurar `equipos` del respaldo.

## Estado

- Local: ✅ migrada el 2026-12-03 (respaldo previo en `respaldos/2026-12-03_183726`).
- Producción: pendiente.

---

# Tecles y control de usos (2026-12-05)

Va **después** de «Inventario dinámico» (necesita el tipo de equipo, `tiposEquipo` y `datoEquipo`).

## Qué cambia

| Dónde | Cambio | Cómo |
|---|---|---|
| `config_formularios` | Tipo «Tecle» con 10 características (accionamiento, capacidad, cadena, color, año, carga de prueba, organismo, n.º de certificado, fecha y vencimiento de la certificación) | A mano en *Tipos de equipo* (ver la lista en el plan) |
| `equipos` | 327 tecles de la lista maestra de SOMARE 2026; el código es el TAG; sin certificación vigente = `Inoperativo` | *Inventario › Subir Inventario Excel* con `importaciones/Inventario-Tecles-2026-v2.xlsx` (lo genera `convertir-lista-maestra-tecles.cjs`) |
| `templateherraequipos` | F24 y F25: `tiposEquipo: ["Tecle"]`; TAG → código, Área → área, Tipo → accionamiento, Capacidad → capacidad | A mano en el constructor (`vincular-plantillas-equipos.cjs` no las cubre) |
| `templateherraequipos` | F24: `controlDeUsos: { activo: true, usos: 6, plantillaSiguiente: "3.04.P37.F25" }` | `configurar-control-de-usos.cjs` o el constructor |
| `equipment_inspection_tracking` | Las cuentas de F24 con el código normalizado (sin espacios, mayúsculas) | `configurar-control-de-usos.cjs` |

## Ojo: el control de tecles se apaga al desplegar hasta configurarlo

La regla «6 pre-usos y luego la frecuente» ya no está en el código: es el control de usos de la plantilla F24. Con el código nuevo desplegado y F24 sin configurar, el pre-uso **no** exige la frecuente. Correr el script inmediatamente después de subir el backend:

```powershell
node scripts/respaldar-colecciones.cjs templateherraequipos equipment_inspection_tracking
```

```powershell
node scripts/configurar-control-de-usos.cjs --plantilla 3.04.P37.F24 --usos 6 --siguiente 3.04.P37.F25
```

```powershell
node scripts/configurar-control-de-usos.cjs --plantilla 3.04.P37.F24 --usos 6 --siguiente 3.04.P37.F25 --apply
```

Otros cambios de comportamiento del código (no tocan la base):

- Solo se inspeccionan equipos **operativos**: el selector no ofrece los Inoperativos / en Mantenimiento / De baja, y el backend rechaza crear la inspección. Sin estado cuenta como operativo.
- El aviso que pedía escribir el TAG a mano ya no existe: el control se revisa al elegir el equipo en el selector.
- La cuenta de usos suma cuando la inspección queda **terminada** (completada sin aprobación, o aprobada), no al guardar un borrador. Aprobar una F25 ahora sí pone la cuenta en cero.

## Verificar

- La segunda corrida del script dice «ya configurado» y «renombradas 0; descartadas 0».
- Abrir F24, elegir un tecle: aparece «X de 6 usos. Faltan …». Un tecle con 6 usos muestra «Ir a la inspección 3.04.P37.F25», y al ir llega con el tecle ya elegido.

## Estado

- Local: ✅ tecles importados (v2: clasificación Herramientas_de_izaje, 39 Inoperativos) y F24/F25 conectadas; control de usos configurado con el script el 2026-12-05 (respaldo en `respaldos/2026-12-05_124611`). La clasificación «Equipos_de_izaje», creada por la primera importación, quedó dada de baja.
- Producción: pendiente.

---

# Estados del equipo, paradas de planta y cobertura mensual (2026-12-06)

Va **después** de «Tecles y control de usos».

## Qué cambia

| Dónde | Cambio | Cómo |
|---|---|---|
| `paradas_planta` (colección nueva) | Los meses con parada de planta, de toda la planta (`anio`, `mes`, `nota`; único por año y mes) | Se crea sola; los meses se anotan en *Configuración › Paradas de planta* (admin y superintendente) |
| `templateherraequipos` | Frecuencia **mensual** en amoladora (F39), esmeril (F40), equipos de soldar (F42), taladro (2.03.P10.F05), escaleras (F33, ya la tenía) y SPCC (F19) | `configurar-frecuencias.cjs` |
| `equipment_inspection_tracking` | La «próxima inspección» de esas plantillas pasa de «última + 30 días» al 1 del mes siguiente (hora de Bolivia) | `configurar-frecuencias.cjs` |
| `equipos` | Nada que migrar: los 23 «De Baja» ya están escritos así, y «Parada de planta» es un estado nuevo que se elige en el inventario | — |

```powershell
node scripts/respaldar-colecciones.cjs templateherraequipos equipment_inspection_tracking
```

```powershell
node scripts/configurar-frecuencias.cjs
```

```powershell
node scripts/configurar-frecuencias.cjs --apply
```

Cambios de comportamiento del código (no tocan la base):

- **Estados del equipo**: Operativo (o sin estado) se inspecciona; Inoperativo, Mantenimiento y De Baja no, ni cuentan como pendientes; «Parada de planta» solo se inspecciona —y ahí sin excepción— en un mes anotado como parada. El selector y el backend aplican la misma regla (`equipos/domain/estado-equipo.ts`, `lib/inventario/estadoEquipo.ts`).
- **Frecuencias de calendario**: mensual, trimestral, semestral y anual van por periodo, no por días corridos. Un equipo inspeccionado el 28 de noviembre vuelve a ofrecerse el 1 de diciembre.
- **Carpeta virtual, vista «Por área» con un mes elegido**: cada carpeta de una plantilla mensual muestra la tarjeta de cobertura (inspeccionados, pendientes del más atrasado al menos con «Inspeccionar», los que no se esperan y las inspecciones cuyo código no está en el inventario). Aparece también la carpeta de una plantilla sin ninguna inspección en el mes. Endpoint: `GET /cobertura-inspecciones?templateCode&area&anio&mes`.
- Una inspección cuenta para un equipo si lo eligió o si su código escrito coincide con el código, el código antiguo o el número de serie, sin separadores ni ceros a la izquierda («ZEAMTG018» = «ZE-AM-TG-0018»).

## Verificar

- La segunda corrida del script dice «ya es mensual» en todas y «a rehacer: 0».
- *Mis inspecciones › Por área*, un área y un mes: la carpeta de Amoladora muestra «N pendientes» y la tarjeta al costado.

## Estado

- Local: ✅ frecuencias configuradas con el script el 2026-12-06 (respaldo en `respaldos/2026-12-06_151233`).
- Producción: pendiente.

# Charlas, control inteligente y gráficos de herramientas (2026-12-24)

Va **después** de «Estados del equipo, paradas de planta y cobertura mensual». **No hay nada que migrar.**

## Qué cambia

| Dónde | Cambio | Cómo |
|---|---|---|
| `charlas_*` (colecciones nuevas) | Charlas, asistencia, metas y material | Se crean solas |
| Carpeta `uploads/charlas` | Los archivos de material; tiene que entrar en el respaldo de `uploads` | Se crea sola |
| `ajustes_inspeccion` (colección nueva) | Si se pregunta la frecuencia al elegir la herramienta. **Empieza apagado** | Se enciende en *Configuración › Paradas de planta* |
| `equipos` | `frecuencia_inspeccion`, `frecuencia_definida_por` e `inoperativo_por_inspeccion` | Se llenan con el uso |
| `inspections_herra_equipos` | `controlInteligente` (preguntas que fallaron y qué equipos quedaron inoperativos); desde ahora también guarda `equipo_id` | Se llena con el uso |

## Ojo antes de desplegar

- El control actúa **apenas se despliega** en toda plantilla con `tiposEquipo`: una pregunta «Obligatorio» que no cumple deja el equipo «Inoperativo», y ese equipo ya no se ofrece ni se deja inspeccionar.
- Casi todas las preguntas están marcadas «Obligatorio». Con las inspecciones locales, cerca del 5 % habría dejado un equipo inoperativo.
- Hay preguntas al revés, donde «No» es lo bueno (F42, «Presenta fugas o pérdida de fluidos»). Hasta corregirlas, márquelas como no obligatorias en el constructor.
- Volver a «Operativo» se hace a mano en el inventario.

## Verificar

- Como **técnico**, elegir una herramienta en Amoladora: tiene que salir la lista de áreas y códigos.
- Gráficos › Herramientas y equipos abre como administrador y como superintendente.

## Estado

- Local: ✅ código listo.
- Producción: pendiente.
